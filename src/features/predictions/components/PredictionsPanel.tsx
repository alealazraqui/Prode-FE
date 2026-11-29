import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { Users } from 'lucide-react'

import type { KnockoutPlayerPick } from '@/features/knockoutLineup/types/knockoutLineup.types'
import {
  formatKnockoutLineupPicksForUser,
  groupKnockoutLineupPicksByUsername,
  sumKnockoutLineupPickPoints,
} from '@/features/knockoutLineup/utils/knockoutLineupUtils'
import { Button } from '@/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { cn } from '@/shared/lib/utils'

import {
  PREDICTIONS_MESSAGES,
  formatAlterDetailLine,
  formatAlterPublicLine,
  formatAlterUnchangedLine,
  formatFailedStealLine,
  formatStealLine,
} from '../constants/predictions.constants'
import { MatchTime, PenaltyWinner } from '../types/prediction.types'
import type { AlterPick, PredictionResponse, StealPick } from '../types/prediction.types'
import {
  buildAliasByUsername,
  buildPredictionPanelItems,
  collectAlterPanelItems,
  collectStealPanelItems,
  resolveUsernameDisplay,
  sortStealPanelItems,
  type PanelListItem,
} from '../utils/predictionsPanelSteals'
import type { AlterMatchResult, AlterOutcome } from '../utils/resolveAlterOutcome'

const PANEL_CLOSE_DELAY_MS = 120

function isHoverPointer(pointerType: string): boolean {
  return pointerType === 'mouse'
}

type PredictionsPanelProps = {
  homeTeamName: string
  awayTeamName: string
  myPrediction?: PredictionResponse
  othersPredictions: PredictionResponse[]
  showPoints: boolean
  showStealDetails: boolean
  stealPicksForMatch?: StealPick[]
  alterPicksForMatch?: AlterPick[]
  matchResult?: AlterMatchResult
  knockoutLineupPicks?: KnockoutPlayerPick[]
  currentUsername?: string
}

function formatPredictionScore(homeGoals: number, awayGoals: number): string {
  return `${homeGoals} - ${awayGoals}`
}

function formatMatchTimeSuffix(
  prediction: PredictionResponse,
  homeTeamName: string,
  awayTeamName: string,
): string | null {
  const { matchTime, penaltyWinner } = prediction
  if (matchTime == null) return null
  if (matchTime === MatchTime.Penales) {
    const winner =
      penaltyWinner === PenaltyWinner.Home
        ? homeTeamName
        : penaltyWinner === PenaltyWinner.Away
          ? awayTeamName
          : null
    return winner != null ? `Penales · ${winner}` : 'Penales'
  }
  return matchTime === MatchTime.TE ? 'TE' : 'TR'
}

function getPointsBadgeClasses(points: number): string {
  if (points >= 3) return 'bg-accent/20 text-accent'
  if (points >= 1) return 'bg-primary/20 text-primary'
  return 'bg-destructive/20 text-destructive'
}

type PredictionRowProps = {
  label: string
  prediction: PredictionResponse
  showPoints: boolean
  isMine?: boolean
  lineupPickSuffix?: string
  knockoutPickPointsBonus?: number
  homeTeamName: string
  awayTeamName: string
}

function PredictionRow({
  label,
  prediction,
  showPoints,
  isMine = false,
  lineupPickSuffix,
  knockoutPickPointsBonus = 0,
  homeTeamName,
  awayTeamName,
}: PredictionRowProps) {
  const matchTimeSuffix = formatMatchTimeSuffix(prediction, homeTeamName, awayTeamName)
  const totalDisplayPoints =
    prediction.pointsCommon != null
      ? prediction.pointsCommon + knockoutPickPointsBonus
      : null

  return (
    <li
      className={cn(
        'flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5',
        isMine ? 'border-accent/35 bg-accent/10' : 'border-white/10 bg-white/5',
      )}
    >
      <span
        className={cn(
          'min-w-0 truncate pt-0.5 text-sm font-medium',
          isMine ? 'text-accent' : 'text-foreground',
        )}
      >
        {label}
      </span>
      <div className="flex min-w-0 shrink flex-col items-end gap-0.5">
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm font-bold tabular-nums text-foreground">
            {formatPredictionScore(prediction.homeGoals, prediction.awayGoals)}
          </span>
          {showPoints && totalDisplayPoints != null && prediction.pointsCommon != null && (
            <span
              className={cn(
                'rounded-md px-2 py-0.5 text-xs font-bold tabular-nums',
                getPointsBadgeClasses(prediction.pointsCommon),
              )}
            >
              +{totalDisplayPoints} pts
            </span>
          )}
        </div>
        {matchTimeSuffix != null && (
          <span className="text-right text-[11px] font-medium text-muted-foreground">
            {matchTimeSuffix}
          </span>
        )}
        {lineupPickSuffix != null && lineupPickSuffix.length > 0 && (
          <span className="text-right text-[11px] font-medium leading-snug text-muted-foreground">
            {lineupPickSuffix}
          </span>
        )}
      </div>
    </li>
  )
}

type KnockoutLineupOnlyRowProps = {
  label: string
  lineupPickLine: string
  isMine?: boolean
}

function KnockoutLineupOnlyRow({ label, lineupPickLine, isMine = false }: KnockoutLineupOnlyRowProps) {
  return (
    <li
      className={cn(
        'flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5',
        isMine ? 'border-accent/35 bg-accent/10' : 'border-white/10 bg-white/5',
      )}
    >
      <span
        className={cn(
          'min-w-0 truncate text-sm font-medium',
          isMine ? 'text-accent' : 'text-foreground',
        )}
      >
        {label}
      </span>
      <span className="text-right text-[11px] font-medium leading-snug text-muted-foreground">
        {lineupPickLine}
      </span>
    </li>
  )
}

type StealPointsRowProps = {
  stealPick: StealPick
  victimPrediction?: PredictionResponse
  aliasByUsername: Map<string, string>
  showPoints: boolean
}

function StealPointsRow({
  stealPick,
  aliasByUsername,
  showPoints,
}: Omit<StealPointsRowProps, 'victimPrediction'>) {
  const stealerDisplay = resolveUsernameDisplay(stealPick.stealerUsername, aliasByUsername)
  const victimDisplay = resolveUsernameDisplay(stealPick.victimUsername, aliasByUsername)
  const label = formatStealLine(stealerDisplay, victimDisplay)

  return (
    <li
      className="flex items-center justify-between gap-3 rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2.5"
      aria-label={label}
    >
      <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-amber-100">{label}</span>
      {showPoints && (
        <span
          className={cn(
            'shrink-0 rounded-md px-2 py-0.5 text-xs font-bold tabular-nums',
            getPointsBadgeClasses(stealPick.stolenPoints),
          )}
        >
          +{stealPick.stolenPoints} pts
        </span>
      )}
    </li>
  )
}

function FailedStealRow({ stealPick, aliasByUsername, showPoints }: Omit<StealPointsRowProps, 'victimPrediction'>) {
  const stealerDisplay = resolveUsernameDisplay(stealPick.stealerUsername, aliasByUsername)
  const victimDisplay = resolveUsernameDisplay(stealPick.victimUsername, aliasByUsername)
  const label = formatFailedStealLine(stealerDisplay, victimDisplay)

  return (
    <li
      className="flex items-center justify-between gap-3 rounded-lg border border-red-400/20 bg-red-500/5 px-3 py-2.5"
      aria-label={label}
    >
      <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-red-200/90">{label}</span>
      {showPoints && (
        <span className="shrink-0 rounded-md bg-destructive/20 px-2 py-0.5 text-xs font-bold tabular-nums text-destructive">
          0 pts
        </span>
      )}
    </li>
  )
}

type AlterRowProps = {
  alterPick: AlterPick
  aliasByUsername: Map<string, string>
}

function formatScore(homeGoals: number, awayGoals: number): string {
  return `${homeGoals} - ${awayGoals}`
}

function AlterPublicRow({ alterPick, aliasByUsername }: AlterRowProps) {
  const altererDisplay = resolveUsernameDisplay(alterPick.altererUsername, aliasByUsername)
  const victimDisplay = resolveUsernameDisplay(alterPick.victimUsername, aliasByUsername)
  const label = formatAlterPublicLine(altererDisplay, victimDisplay)

  return (
    <li
      className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2.5"
      aria-label={label}
    >
      <span className="block text-sm font-medium leading-snug text-amber-100">{label}</span>
    </li>
  )
}

type AlterDetailRowProps = AlterRowProps & {
  outcome: AlterOutcome
}

function AlterDetailRow({ alterPick, aliasByUsername, outcome }: AlterDetailRowProps) {
  const altererDisplay = resolveUsernameDisplay(alterPick.altererUsername, aliasByUsername)
  const victimDisplay = resolveUsernameDisplay(alterPick.victimUsername, aliasByUsername)

  if (
    alterPick.predictionOriginal == null ||
    alterPick.predictionEffective == null ||
    alterPick.pointsCommon == null
  ) {
    return <AlterPublicRow alterPick={alterPick} aliasByUsername={aliasByUsername} />
  }

  const label =
    outcome === 'unchanged'
      ? formatAlterUnchangedLine(altererDisplay, victimDisplay)
      : formatAlterDetailLine(altererDisplay, victimDisplay, outcome)

  return (
    <li
      className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2.5"
      aria-label={label}
    >
      <span className="block text-sm font-medium leading-snug text-amber-100">{label}</span>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-md bg-white/5 px-2 py-1 font-semibold text-muted-foreground">
          {PREDICTIONS_MESSAGES.ALTER_ORIGINAL_LABEL}:{' '}
          <span className="text-foreground">
            {formatScore(
              alterPick.predictionOriginal.homeGoals,
              alterPick.predictionOriginal.awayGoals,
            )}
          </span>
        </span>
        <span className="text-muted-foreground">-&gt;</span>
        <span className="rounded-md bg-amber-400/15 px-2 py-1 font-semibold text-amber-100">
          {PREDICTIONS_MESSAGES.ALTER_EFFECTIVE_LABEL}:{' '}
          {formatScore(
            alterPick.predictionEffective.homeGoals,
            alterPick.predictionEffective.awayGoals,
          )}
        </span>
        <span
          className={cn(
            'rounded-md px-2 py-1 font-bold tabular-nums',
            getPointsBadgeClasses(alterPick.pointsCommon),
          )}
        >
          +{alterPick.pointsCommon} pts
        </span>
      </div>
    </li>
  )
}

function renderPanelItem(
  item: PanelListItem,
  aliasByUsername: Map<string, string>,
  showPoints: boolean,
  lineupPickSuffixByUsername: Map<string, string>,
  lineupPickPointsByUsername: Map<string, number>,
  homeTeamName: string,
  awayTeamName: string,
) {
  if (item.kind === 'steal') {
    return (
      <StealPointsRow
        key={`steal-${item.stealPick.stealerUsername}-${item.stealPick.victimUsername}-${item.stealPick.matchId}`}
        stealPick={item.stealPick}
        aliasByUsername={aliasByUsername}
        showPoints={showPoints}
      />
    )
  }

  if (item.kind === 'failed-steal') {
    return (
      <FailedStealRow
        key={`failed-steal-${item.stealPick.stealerUsername}-${item.stealPick.victimUsername}-${item.stealPick.matchId}`}
        stealPick={item.stealPick}
        aliasByUsername={aliasByUsername}
        showPoints={showPoints}
      />
    )
  }

  if (item.kind === 'alter-public') {
    return (
      <AlterPublicRow
        key={`alter-public-${item.alterPick.altererUsername}-${item.alterPick.victimUsername}-${item.alterPick.matchId}`}
        alterPick={item.alterPick}
        aliasByUsername={aliasByUsername}
      />
    )
  }

  if (item.kind === 'alter-detail') {
    return (
      <AlterDetailRow
        key={`alter-detail-${item.alterPick.altererUsername}-${item.alterPick.victimUsername}-${item.alterPick.matchId}`}
        alterPick={item.alterPick}
        aliasByUsername={aliasByUsername}
        outcome={item.outcome}
      />
    )
  }

  return (
    <PredictionRow
      key={`${item.prediction.username}-${item.prediction.matchId}`}
      label={item.label}
      prediction={item.prediction}
      showPoints={showPoints}
      isMine={item.isMine}
      lineupPickSuffix={lineupPickSuffixByUsername.get(item.prediction.username)}
      knockoutPickPointsBonus={lineupPickPointsByUsername.get(item.prediction.username) ?? 0}
      homeTeamName={homeTeamName}
      awayTeamName={awayTeamName}
    />
  )
}

export function PredictionsPanel({
  homeTeamName,
  awayTeamName,
  myPrediction,
  othersPredictions,
  showPoints,
  showStealDetails,
  stealPicksForMatch = [],
  alterPicksForMatch = [],
  matchResult,
  knockoutLineupPicks = [],
  currentUsername,
}: PredictionsPanelProps) {
  const [open, setOpen] = useState(false)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const aliasByUsername = useMemo(() => {
    const map = buildAliasByUsername(myPrediction, othersPredictions)
    for (const pick of knockoutLineupPicks) {
      if (!map.has(pick.username)) {
        map.set(pick.username, pick.alias)
      }
    }
    return map
  }, [knockoutLineupPicks, myPrediction, othersPredictions])

  const lineupPickSuffixByUsername = useMemo(() => {
    const suffixByUsername = new Map<string, string>()
    for (const [username, picks] of groupKnockoutLineupPicksByUsername(knockoutLineupPicks)) {
      suffixByUsername.set(username, formatKnockoutLineupPicksForUser(picks, showPoints))
    }
    return suffixByUsername
  }, [knockoutLineupPicks, showPoints])

  const lineupPickPointsByUsername = useMemo(() => {
    const pointsByUsername = new Map<string, number>()
    for (const [username, picks] of groupKnockoutLineupPicksByUsername(knockoutLineupPicks)) {
      pointsByUsername.set(username, sumKnockoutLineupPickPoints(picks))
    }
    return pointsByUsername
  }, [knockoutLineupPicks])

  const lineupOnlyRows = useMemo(() => {
    if (knockoutLineupPicks.length === 0) return []

    const usernamesWithPredictions = new Set<string>()
    if (myPrediction != null) usernamesWithPredictions.add(myPrediction.username)
    for (const prediction of othersPredictions) {
      usernamesWithPredictions.add(prediction.username)
    }

    return [...lineupPickSuffixByUsername.entries()]
      .filter(([username]) => !usernamesWithPredictions.has(username))
      .map(([username, lineupPickLine]) => ({
        username,
        label: resolveUsernameDisplay(username, aliasByUsername),
        lineupPickLine,
        isMine: currentUsername != null && username === currentUsername,
      }))
  }, [
    aliasByUsername,
    currentUsername,
    knockoutLineupPicks.length,
    lineupPickSuffixByUsername,
    myPrediction,
    othersPredictions,
  ])

  const panelItems = useMemo(() => {
    const allPredictions = [
      ...(myPrediction != null ? [myPrediction] : []),
      ...othersPredictions,
    ]

    const stealItems = collectStealPanelItems({
      stealPicks: stealPicksForMatch,
      allPredictions,
      showPoints,
      showStealDetails,
    })
    const alterItems = collectAlterPanelItems({
      alterPicks: alterPicksForMatch,
      allPredictions,
      showAlterDetails: showPoints,
      matchResult,
    })

    const predictionItems = buildPredictionPanelItems({
      myPrediction,
      othersPredictions,
      myPredictionLabel: PREDICTIONS_MESSAGES.MY_PREDICTION_LABEL,
      knockoutPickPointsByUsername: lineupPickPointsByUsername,
    })

    const sortedSteals = showPoints ? sortStealPanelItems(stealItems, aliasByUsername) : stealItems

    return [...alterItems, ...sortedSteals, ...predictionItems]
  }, [
    alterPicksForMatch,
    aliasByUsername,
    lineupPickPointsByUsername,
    matchResult,
    myPrediction,
    othersPredictions,
    showPoints,
    showStealDetails,
    stealPicksForMatch,
  ])

  const hasKnockoutLineupPicks = knockoutLineupPicks.length > 0
  const hasPredictions =
    myPrediction != null ||
    othersPredictions.length > 0 ||
    (showStealDetails && stealPicksForMatch.length > 0) ||
    alterPicksForMatch.length > 0 ||
    hasKnockoutLineupPicks

  if (!hasPredictions) {
    return null
  }

  const matchLabel = `${homeTeamName} vs ${awayTeamName}`

  const clearCloseTimer = () => {
    if (closeTimerRef.current != null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const openPanel = () => {
    clearCloseTimer()
    setOpen(true)
  }

  const scheduleClose = () => {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => setOpen(false), PANEL_CLOSE_DELAY_MS)
  }

  const handlePointerEnter = (event: PointerEvent) => {
    if (isHoverPointer(event.pointerType)) {
      openPanel()
    }
  }

  const handlePointerLeave = (event: PointerEvent) => {
    if (isHoverPointer(event.pointerType)) {
      scheduleClose()
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 border-white/15 bg-white/5 text-xs hover:border-accent/40 hover:bg-accent/10"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          <Users className="size-3.5" aria-hidden />
          {PREDICTIONS_MESSAGES.VIEW_PREDICTIONS}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        className="w-80 p-0 sm:w-96"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <div className="border-b border-white/10 px-4 py-3">
          <p className="text-sm font-semibold text-foreground">{PREDICTIONS_MESSAGES.PANEL_TITLE}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{matchLabel}</p>
        </div>
        <ul
          className="flex max-h-64 flex-col gap-2 overflow-y-auto p-3"
          aria-label={PREDICTIONS_MESSAGES.PANEL_TITLE}
        >
          {panelItems.map((item) =>
            renderPanelItem(
              item,
              aliasByUsername,
              showPoints,
              lineupPickSuffixByUsername,
              lineupPickPointsByUsername,
              homeTeamName,
              awayTeamName,
            ),
          )}
          {lineupOnlyRows.map((row) => (
            <KnockoutLineupOnlyRow
              key={`knockout-lineup-${row.username}`}
              label={row.label}
              lineupPickLine={row.lineupPickLine}
              isMine={row.isMine}
            />
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
