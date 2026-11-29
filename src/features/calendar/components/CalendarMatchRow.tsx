import type { KeyboardEvent, RefCallback } from 'react'

import { PredictionsPanel } from '@/features/predictions/components/PredictionsPanel'
import { PREDICTIONS_MESSAGES } from '@/features/predictions/constants/predictions.constants'
import type {
  AlterPick as PredictionAlterPick,
  MatchTime,
  PenaltyWinner,
  PredictionResponse,
  StealPick,
} from '@/features/predictions/types/prediction.types'
import { MatchTime as MatchTimeValues, PenaltyWinner as PenaltyWinnerValues } from '@/features/predictions/types/prediction.types'
import { isPostKickoff } from '@/features/predictions/utils/isPostKickoff'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/lib/utils'

import type { KnockoutPlayerPick } from '@/features/knockoutLineup/types/knockoutLineup.types'
import { resolveKnockoutLineupPicksForMatch } from '@/features/knockoutLineup/utils/knockoutLineupUtils'

import type { GoalInputColumn } from '../hooks/usePredictionGoalsNavigation'
import type { AlterMatchActionConfig } from '../types/alter.types'
import { MatchRound, MatchStatus, type Match } from '../types/match.types'
import { formatKickoffDate, formatKickoffTime, formatScore } from '../utils/calendarDayUtils'
import { shouldShowMatchResult } from '../utils/matchDisplayUtils'
import { resolveTeamFlagCode } from '../utils/teamFlagCode'

import { AlterMatchAction } from './AlterMatchAction'
import { StealMatchAction, type StealMatchActionConfig } from './StealMatchAction'

/** En desktop, ancho fijo del bloque central para alinear equipos entre filas. */
const MATCH_SCORE_COLUMN_CLASS =
  'flex w-auto shrink-0 flex-col items-center justify-center sm:w-[9.25rem]'

/** En desktop, slot fijo a la derecha para que el grid no se desplace con/sin panel. */
const MATCH_PANEL_SLOT_CLASS =
  'hidden w-[9.25rem] shrink-0 items-center justify-end sm:flex'

/** En mobile el centro es auto; en desktop columnas fijas para alinear filas. */
const MATCH_GRID_CLASS =
  'grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_9.25rem_minmax(0,1fr)] sm:gap-4'

const MATCH_SCORE_LABEL_CLASS =
  'text-[11px] font-bold uppercase tracking-widest text-muted-foreground'

const MATCH_SCORE_VALUE_ROW_CLASS =
  'mt-1 flex h-8 min-w-full items-center justify-center sm:h-9'

const KNOCKOUT_MATCH_TIME_BUTTON_CLASS =
  'h-7 min-w-[2.85rem] rounded-md px-2 text-[10px] font-black uppercase tracking-wide transition-colors sm:min-w-[3.1rem] sm:text-[11px]'

function knockoutMatchTimeButtonClass(isSelected: boolean): string {
  return cn(
    KNOCKOUT_MATCH_TIME_BUTTON_CLASS,
    isSelected
      ? 'bg-primary text-primary-foreground shadow-[0_0_12px_rgba(234,179,8,0.2)] hover:bg-primary hover:text-primary-foreground'
      : 'bg-white/10 text-muted-foreground hover:bg-white/15 hover:text-foreground',
  )
}

export type CalendarMatchRowPresentation = 'default' | 'knockout'

function MatchKickoffBadge({
  kickoffAt,
  showDate,
  className,
}: {
  kickoffAt: string
  showDate: boolean
  className?: string
}) {
  return (
    <time
      dateTime={kickoffAt}
      className={cn(
        'flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-white/10 bg-white/[0.055] px-3 py-2 tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]',
        'sm:w-[4.75rem] sm:px-2.5',
        className,
      )}
    >
      {showDate && (
        <span className="text-[10px] font-bold leading-none text-muted-foreground sm:text-[11px]">
          {formatKickoffDate(kickoffAt)}
        </span>
      )}
      <span
        className={cn(
          'font-black leading-none text-primary',
          showDate ? 'text-base' : 'text-sm sm:text-base',
        )}
      >
        {formatKickoffTime(kickoffAt)}
      </span>
    </time>
  )
}

function TeamFlag({ code, name }: { code: string | null; name: string }) {
  const flagCode = resolveTeamFlagCode(code)

  if (flagCode) {
    return (
      <img
        src={`https://flagcdn.com/w80/${flagCode}.png`}
        alt={`Bandera de ${name}`}
        width={40}
        height={28}
        className="h-7 w-10 shrink-0 rounded-sm object-cover shadow-sm sm:h-8 sm:w-11"
        loading="lazy"
      />
    )
  }

  return (
    <div className="flex h-7 w-10 shrink-0 items-center justify-center rounded-sm bg-white/10 text-[10px] font-bold text-muted-foreground sm:h-8 sm:w-11">
      ?
    </div>
  )
}

function TeamDisplay({
  code,
  name,
  side,
  compact = false,
}: {
  code: string | null
  name: string
  side: 'home' | 'away'
  compact?: boolean
}) {
  const nameNode = (
    <span
      className={cn(
        'min-w-0 truncate font-bold text-foreground',
        compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-lg',
        side === 'home' ? 'text-right' : 'text-left',
      )}
    >
      {name}
    </span>
  )

  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-2.5 sm:gap-3',
        side === 'home' ? 'justify-end' : 'justify-start',
      )}
    >
      {side === 'home' ? (
        <>
          {nameNode}
          <TeamFlag code={code} name={name} />
        </>
      ) : (
        <>
          <TeamFlag code={code} name={name} />
          {nameNode}
        </>
      )}
    </div>
  )
}

const GOAL_INPUT_MAX_LENGTH = 2

function applyGoalInput(previousValue: string, rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '').slice(0, GOAL_INPUT_MAX_LENGTH)
  // Si el valor era "0" y el usuario tipea un dígito sin borrar, el browser arma "02".
  // Reemplazar en lugar de prefijar (respaldo si select-on-focus no aplica, ej. mobile).
  if (previousValue === '0' && digits.length === 2 && digits.startsWith('0')) {
    return digits.slice(1)
  }
  return digits
}

type GoalInputProps = {
  value: string
  onChange: (value: string) => void
  ariaLabel: string
  inputRef: RefCallback<HTMLInputElement>
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
  disabled?: boolean
  presentation?: CalendarMatchRowPresentation
  allowEmptyOnBlur?: boolean
}

function GoalInput({
  value,
  onChange,
  ariaLabel,
  inputRef,
  onKeyDown,
  disabled = false,
  presentation = 'default',
  allowEmptyOnBlur = false,
}: GoalInputProps) {
  return (
    <Input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={GOAL_INPUT_MAX_LENGTH}
      value={value}
      onChange={(event) => onChange(applyGoalInput(value, event.target.value))}
      onFocus={(event) => event.target.select()}
      onBlur={() => {
        if (!allowEmptyOnBlur && value === '') onChange('0')
      }}
      onKeyDown={onKeyDown}
      aria-label={ariaLabel}
      disabled={disabled}
      className={cn(
        presentation === 'knockout'
          ? 'h-8 w-10 rounded-md border-white/15 bg-black/35 px-1 text-center text-base font-black tabular-nums shadow-inner focus-visible:ring-primary/60 sm:h-9 sm:w-11 sm:text-lg'
          : 'h-8 w-11 border-white/15 bg-white/5 px-1 text-center text-base font-bold tabular-nums sm:w-12 sm:text-lg',
      )}
    />
  )
}

function parseGoalValue(value: string): number {
  return parseInt(value, 10) || 0
}

function isGoalFieldFilled(value: string): boolean {
  return value.trim() !== ''
}

function isTiedScore(homeGoals: string, awayGoals: string): boolean {
  if (!isGoalFieldFilled(homeGoals) || !isGoalFieldFilled(awayGoals)) return false
  return parseGoalValue(homeGoals) === parseGoalValue(awayGoals)
}

function resolveEditableGoalsDisplay(
  draftGoals: { homeGoals: string; awayGoals: string } | undefined,
  myPrediction: PredictionResponse | undefined,
  useEmptyDefault: boolean,
): { homeGoals: string; awayGoals: string } {
  if (draftGoals != null) return draftGoals
  if (myPrediction?.homeGoals != null && myPrediction.awayGoals != null) {
    return {
      homeGoals: String(myPrediction.homeGoals),
      awayGoals: String(myPrediction.awayGoals),
    }
  }
  if (useEmptyDefault) {
    return { homeGoals: '', awayGoals: '' }
  }
  return { homeGoals: '0', awayGoals: '0' }
}

const MATCH_TIME_OPTIONS = [
  { value: MatchTimeValues.TR, label: PREDICTIONS_MESSAGES.SECOND_ROUND_TR },
  { value: MatchTimeValues.TE, label: PREDICTIONS_MESSAGES.SECOND_ROUND_TE },
  { value: MatchTimeValues.Penales, label: PREDICTIONS_MESSAGES.SECOND_ROUND_PENALES },
] as const

type SecondRoundInputsProps = {
  matchTime: MatchTime | undefined
  penaltyWinner: PenaltyWinner | undefined
  onMatchTimeChange: (matchTime: MatchTime) => void
  onPenaltyWinnerChange: (penaltyWinner: PenaltyWinner) => void
}

function SecondRoundInputs({
  matchTime,
  penaltyWinner,
  onMatchTimeChange,
  onPenaltyWinnerChange,
}: SecondRoundInputsProps) {
  return (
    <div className="mb-2 flex w-full flex-col items-center gap-1.5">
      <span className={MATCH_SCORE_LABEL_CLASS}>
        {PREDICTIONS_MESSAGES.SECOND_ROUND_MATCH_TIME_LABEL}
      </span>
      <div className="flex flex-wrap justify-center gap-1.5" role="radiogroup" aria-label="Tiempo de definición">
        {MATCH_TIME_OPTIONS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={matchTime === option.value ? 'default' : 'outline'}
            className={cn(
              'h-7 min-w-[3.25rem] px-2.5 text-[11px] font-bold uppercase tracking-wide',
              matchTime === option.value
                ? 'bg-primary text-primary-foreground'
                : 'border-white/15 bg-white/5 text-foreground hover:bg-white/10',
            )}
            role="radio"
            aria-checked={matchTime === option.value}
            onClick={() => onMatchTimeChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      {matchTime === MatchTimeValues.Penales && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_WINNER_LABEL}
          </span>
          <div className="flex flex-wrap justify-center gap-1.5" role="radiogroup" aria-label="Ganador en penales">
            <Button
              type="button"
              size="sm"
              variant={penaltyWinner === PenaltyWinnerValues.Home ? 'default' : 'outline'}
              className={cn(
                'h-7 max-w-[8rem] truncate px-2.5 text-[11px] font-bold',
                penaltyWinner === PenaltyWinnerValues.Home
                  ? 'bg-primary text-primary-foreground'
                  : 'border-white/15 bg-white/5 text-foreground hover:bg-white/10',
              )}
              role="radio"
              aria-checked={penaltyWinner === PenaltyWinnerValues.Home}
              onClick={() => onPenaltyWinnerChange(PenaltyWinnerValues.Home)}
            >
              {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_HOME}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={penaltyWinner === PenaltyWinnerValues.Away ? 'default' : 'outline'}
              className={cn(
                'h-7 max-w-[8rem] truncate px-2.5 text-[11px] font-bold',
                penaltyWinner === PenaltyWinnerValues.Away
                  ? 'bg-primary text-primary-foreground'
                  : 'border-white/15 bg-white/5 text-foreground hover:bg-white/10',
              )}
              role="radio"
              aria-checked={penaltyWinner === PenaltyWinnerValues.Away}
              onClick={() => onPenaltyWinnerChange(PenaltyWinnerValues.Away)}
            >
              {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_AWAY}
            </Button>
          </div>
          {!penaltyWinner && (
            <p className="text-center text-[11px] font-medium text-destructive" role="alert">
              {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_WINNER_REQUIRED}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function KnockoutSecondRoundInputs({
  matchTime,
  penaltyWinner,
  onMatchTimeChange,
  onPenaltyWinnerChange,
}: SecondRoundInputsProps) {
  return (
    <div className="flex flex-col gap-2 border-t border-white/8 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {PREDICTIONS_MESSAGES.SECOND_ROUND_MATCH_TIME_LABEL}
        </span>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Tiempo de definicion">
          {MATCH_TIME_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant="ghost"
              className={knockoutMatchTimeButtonClass(matchTime === option.value)}
              role="radio"
              aria-checked={matchTime === option.value}
              onClick={() => onMatchTimeChange(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {matchTime === MatchTimeValues.Penales && (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_WINNER_LABEL}
            </span>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Ganador en penales">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className={cn(
                  knockoutMatchTimeButtonClass(penaltyWinner === PenaltyWinnerValues.Home),
                  'min-w-[4.5rem] normal-case tracking-normal',
                )}
                role="radio"
                aria-checked={penaltyWinner === PenaltyWinnerValues.Home}
                onClick={() => onPenaltyWinnerChange(PenaltyWinnerValues.Home)}
              >
                {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_HOME}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className={cn(
                  knockoutMatchTimeButtonClass(penaltyWinner === PenaltyWinnerValues.Away),
                  'min-w-[4.5rem] normal-case tracking-normal',
                )}
                role="radio"
                aria-checked={penaltyWinner === PenaltyWinnerValues.Away}
                onClick={() => onPenaltyWinnerChange(PenaltyWinnerValues.Away)}
              >
                {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_AWAY}
              </Button>
            </div>
          </div>
          {!penaltyWinner && (
            <p className="text-center text-[10px] font-medium text-destructive" role="alert">
              {PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_WINNER_REQUIRED}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

type PredictionInputsProps = {
  homeGoals: string
  awayGoals: string
  onHomeGoalsChange: (value: string) => void
  onAwayGoalsChange: (value: string) => void
  rowIndex: number
  registerGoalInput: (rowIndex: number, column: GoalInputColumn) => RefCallback<HTMLInputElement>
  onGoalKeyDown: (rowIndex: number, column: GoalInputColumn, event: KeyboardEvent<HTMLInputElement>) => void
  showSecondRoundInputs: boolean
  matchTime: MatchTime | undefined
  penaltyWinner: PenaltyWinner | undefined
  onMatchTimeChange?: (matchTime: MatchTime) => void
  onPenaltyWinnerChange?: (penaltyWinner: PenaltyWinner) => void
  presentation?: CalendarMatchRowPresentation
}

function PredictionInputs({
  homeGoals,
  awayGoals,
  onHomeGoalsChange,
  onAwayGoalsChange,
  rowIndex,
  registerGoalInput,
  onGoalKeyDown,
  showSecondRoundInputs,
  matchTime,
  penaltyWinner,
  onMatchTimeChange,
  onPenaltyWinnerChange,
  presentation = 'default',
}: PredictionInputsProps) {
  const isKnockoutPresentation = presentation === 'knockout'
  const goalsDisabled =
    !isKnockoutPresentation && showSecondRoundInputs && matchTime == null
  const allowEmptyOnBlur = isKnockoutPresentation
  const showTieError =
    showSecondRoundInputs &&
    (matchTime === MatchTimeValues.TR || matchTime === MatchTimeValues.TE) &&
    isTiedScore(homeGoals, awayGoals)

  return (
    <div className={MATCH_SCORE_COLUMN_CLASS}>
      {showSecondRoundInputs && onMatchTimeChange != null && onPenaltyWinnerChange != null && (
        <SecondRoundInputs
          matchTime={matchTime}
          penaltyWinner={penaltyWinner}
          onMatchTimeChange={onMatchTimeChange}
          onPenaltyWinnerChange={onPenaltyWinnerChange}
        />
      )}
      <div className={cn(MATCH_SCORE_VALUE_ROW_CLASS, 'gap-1.5')}>
        <GoalInput
          value={homeGoals}
          onChange={onHomeGoalsChange}
          ariaLabel="Goles local"
          inputRef={registerGoalInput(rowIndex, 0)}
          onKeyDown={(event) => onGoalKeyDown(rowIndex, 0, event)}
          disabled={goalsDisabled}
          presentation={presentation}
          allowEmptyOnBlur={allowEmptyOnBlur}
        />
        <span className="text-sm font-bold text-muted-foreground">-</span>
        <GoalInput
          value={awayGoals}
          onChange={onAwayGoalsChange}
          ariaLabel="Goles visitante"
          inputRef={registerGoalInput(rowIndex, 1)}
          onKeyDown={(event) => onGoalKeyDown(rowIndex, 1, event)}
          disabled={goalsDisabled}
          presentation={presentation}
          allowEmptyOnBlur={allowEmptyOnBlur}
        />
      </div>
      {showTieError && (
        <p className="mt-1 max-w-full text-center text-[11px] font-medium leading-tight text-destructive" role="alert">
          {PREDICTIONS_MESSAGES.SECOND_ROUND_TIE_ERROR}
        </p>
      )}
    </div>
  )
}

type MatchResultScoreProps = {
  isPendingLoad: boolean
  isFinished: boolean
  realScore: string
}

function MatchResultScore({ isPendingLoad, isFinished, realScore }: MatchResultScoreProps) {
  return (
    <div className={MATCH_SCORE_COLUMN_CLASS}>
      <span className={MATCH_SCORE_LABEL_CLASS}>Resultado</span>
      <div className={MATCH_SCORE_VALUE_ROW_CLASS}>
        {isPendingLoad ? (
          <span className="max-w-full text-center text-[10px] font-semibold leading-tight text-muted-foreground sm:text-xs">
            Pendiente de carga
          </span>
        ) : (
          <span
            className={cn(
              'text-xl font-black tabular-nums sm:text-2xl',
              isFinished ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {realScore}
          </span>
        )}
      </div>
    </div>
  )
}

type CalendarMatchRowProps = {
  match: Match
  rowIndex: number
  myPrediction?: PredictionResponse
  othersPredictions: PredictionResponse[]
  registerGoalInput: (rowIndex: number, column: GoalInputColumn) => RefCallback<HTMLInputElement>
  onGoalKeyDown: (rowIndex: number, column: GoalInputColumn, event: KeyboardEvent<HTMLInputElement>) => void
  draftGoals: { homeGoals: string; awayGoals: string } | undefined
  onGoalsChange: (homeGoals: string, awayGoals: string) => void
  draftMatchTime?: MatchTime
  draftPenaltyWinner?: PenaltyWinner
  onMatchTimeChange?: (matchTime: MatchTime) => void
  onPenaltyWinnerChange?: (penaltyWinner: PenaltyWinner) => void
  stealAction?: StealMatchActionConfig
  alterAction?: AlterMatchActionConfig
  allStealPicks?: StealPick[]
  allAlterPicks?: PredictionAlterPick[]
  presentation?: CalendarMatchRowPresentation
  myKnockoutLineupPicks?: KnockoutPlayerPick[]
  allStartedKnockoutLineupPicks?: KnockoutPlayerPick[]
  currentUsername?: string
}

export function CalendarMatchRow({
  match,
  rowIndex,
  myPrediction,
  othersPredictions,
  registerGoalInput,
  onGoalKeyDown,
  draftGoals,
  onGoalsChange,
  draftMatchTime,
  draftPenaltyWinner,
  onMatchTimeChange,
  onPenaltyWinnerChange,
  stealAction,
  alterAction,
  allStealPicks,
  allAlterPicks,
  presentation = 'default',
  myKnockoutLineupPicks = [],
  allStartedKnockoutLineupPicks = [],
  currentUsername,
}: CalendarMatchRowProps) {
  const isFinished = match.status === MatchStatus.Finished
  const postKickoff = isPostKickoff(match.kickoffAt)
  const showMatchResult = shouldShowMatchResult(match)
  const isPendingLoad = postKickoff && !isFinished
  const realScore = formatScore(match.homeGoals, match.awayGoals)
  const showPoints = isFinished
  const isKnockoutPresentation = presentation === 'knockout'
  const showSecondRoundInputs =
    match.round > MatchRound.FirstRound && !showMatchResult && onMatchTimeChange != null
  const stealPicksForMatch =
    postKickoff && allStealPicks != null
      ? allStealPicks.filter((stealPick) => stealPick.matchId === match.matchId)
      : []
  const showStealDetails = stealPicksForMatch.length > 0
  const alterPicksForMatch =
    postKickoff && allAlterPicks != null
      ? allAlterPicks.filter((alterPick) => alterPick.matchId === match.matchId)
      : []

  const homeGoals = resolveEditableGoalsDisplay(
    draftGoals,
    myPrediction,
    isKnockoutPresentation && showSecondRoundInputs,
  ).homeGoals
  const awayGoals = resolveEditableGoalsDisplay(
    draftGoals,
    myPrediction,
    isKnockoutPresentation && showSecondRoundInputs,
  ).awayGoals
  const matchTime = draftMatchTime ?? myPrediction?.matchTime ?? undefined
  const rawPenaltyWinner = draftPenaltyWinner ?? myPrediction?.penaltyWinner ?? undefined
  const penaltyWinner =
    matchTime === MatchTimeValues.Penales ? rawPenaltyWinner : undefined
  const isPenalesMatchTime = matchTime === MatchTimeValues.Penales

  function handleGoalsChange(nextHomeGoals: string, nextAwayGoals: string) {
    if (isPenalesMatchTime) {
      onGoalsChange(nextHomeGoals, nextHomeGoals)
      return
    }
    onGoalsChange(nextHomeGoals, nextAwayGoals)
  }

  function handleMatchTimeChange(nextMatchTime: MatchTime) {
    onMatchTimeChange?.(nextMatchTime)
    if (nextMatchTime === MatchTimeValues.Penales) {
      onGoalsChange(homeGoals, homeGoals)
    }
  }
  const showKickoffDate = match.round > MatchRound.FirstRound
  const knockoutLineupPicksForMatch = resolveKnockoutLineupPicksForMatch(
    match.matchId,
    match.kickoffAt,
    myKnockoutLineupPicks,
    allStartedKnockoutLineupPicks,
  )
  const showPredictionsPanel =
    showMatchResult || (isKnockoutPresentation && knockoutLineupPicksForMatch.length > 0)
  const predictionsPanelProps = showPredictionsPanel
    ? {
        homeTeamName: match.homeTeam.name,
        awayTeamName: match.awayTeam.name,
        myPrediction,
        othersPredictions,
        showPoints,
        showStealDetails,
        stealPicksForMatch,
        alterPicksForMatch,
        matchResult:
          isFinished && match.homeGoals != null && match.awayGoals != null
            ? { homeGoals: match.homeGoals, awayGoals: match.awayGoals }
            : undefined,
        knockoutLineupPicks: knockoutLineupPicksForMatch,
        currentUsername,
      }
    : null
  const hasActionSlot = stealAction != null || alterAction != null
  const useKnockoutPredictionLayout =
    isKnockoutPresentation &&
    showSecondRoundInputs &&
    !showMatchResult &&
    onPenaltyWinnerChange != null
  const knockoutGoalsDisabled = false
  const knockoutShowTieError =
    useKnockoutPredictionLayout &&
    (matchTime === MatchTimeValues.TR || matchTime === MatchTimeValues.TE) &&
    isTiedScore(homeGoals, awayGoals)

  return (
    <article
      className={cn(
        isKnockoutPresentation
          ? 'group relative overflow-hidden rounded-lg border border-white/12 bg-[rgba(10,10,10,0.82)] p-3 shadow-[0_0_12px_rgba(34,197,94,0.06),0_8px_20px_rgba(0,0,0,0.28)] backdrop-blur-lg sm:p-3.5'
          : 'calendar-match-card group relative overflow-hidden rounded-2xl border border-white/12 bg-[rgba(10,10,10,0.82)] p-5 backdrop-blur-lg hover:border-accent/35 sm:p-6',
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-80"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(34,197,94,0.5), rgba(234,179,8,0.35), transparent)',
        }}
      />

      <div className={cn('flex flex-col', isKnockoutPresentation ? 'gap-2' : 'gap-3')}>
        {useKnockoutPredictionLayout ? (
          <>
            <div className="flex items-center gap-2 sm:gap-3">
              <MatchKickoffBadge
                kickoffAt={match.kickoffAt}
                showDate={showKickoffDate}
                className="w-[3.75rem] px-2 py-1.5 sm:w-[4.25rem]"
              />

              <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 sm:grid-cols-[minmax(0,1fr)_7.5rem_minmax(0,1fr)] sm:gap-3">
                <TeamDisplay
                  code={match.homeTeam.code}
                  name={match.homeTeam.name}
                  side="home"
                  compact
                />

                <div className="flex flex-col items-center justify-center">
                  <div className="flex h-8 items-center justify-center gap-1 sm:h-9">
                    <GoalInput
                      value={homeGoals}
                      onChange={(v) => handleGoalsChange(v, awayGoals)}
                      ariaLabel="Goles local"
                      inputRef={registerGoalInput(rowIndex, 0)}
                      onKeyDown={(event) => onGoalKeyDown(rowIndex, 0, event)}
                      disabled={knockoutGoalsDisabled}
                      presentation="knockout"
                      allowEmptyOnBlur
                    />
                    <span className="text-xs font-black text-muted-foreground">-</span>
                    <GoalInput
                      value={awayGoals}
                      onChange={(v) => handleGoalsChange(homeGoals, v)}
                      ariaLabel="Goles visitante"
                      inputRef={registerGoalInput(rowIndex, 1)}
                      onKeyDown={(event) => onGoalKeyDown(rowIndex, 1, event)}
                      disabled={knockoutGoalsDisabled}
                      presentation="knockout"
                      allowEmptyOnBlur
                    />
                  </div>
                  {knockoutShowTieError && (
                    <p
                      className="mt-0.5 max-w-[10rem] text-center text-[10px] font-medium leading-tight text-destructive"
                      role="alert"
                    >
                      {PREDICTIONS_MESSAGES.SECOND_ROUND_TIE_ERROR}
                    </p>
                  )}
                </div>

                <TeamDisplay
                  code={match.awayTeam.code}
                  name={match.awayTeam.name}
                  side="away"
                  compact
                />
              </div>

              <div className={MATCH_PANEL_SLOT_CLASS}>
                {predictionsPanelProps != null && <PredictionsPanel {...predictionsPanelProps} />}
              </div>
            </div>

            {predictionsPanelProps != null && (
              <div className="flex justify-end sm:hidden">
                <PredictionsPanel {...predictionsPanelProps} />
              </div>
            )}

            <KnockoutSecondRoundInputs
              matchTime={matchTime}
              penaltyWinner={penaltyWinner}
              onMatchTimeChange={handleMatchTimeChange}
              onPenaltyWinnerChange={onPenaltyWinnerChange}
            />
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 sm:gap-3">
              {isKnockoutPresentation ? (
                <MatchKickoffBadge
                  kickoffAt={match.kickoffAt}
                  showDate={showKickoffDate}
                  className={showKickoffDate ? 'w-[3.75rem] px-2 py-1.5 sm:w-[4.25rem]' : 'w-14 sm:w-[4.25rem]'}
                />
              ) : (
                <time
                  dateTime={match.kickoffAt}
                  className="w-16 shrink-0 text-center text-base font-bold tabular-nums text-primary sm:w-[4.5rem] sm:text-lg"
                >
                  {formatKickoffTime(match.kickoffAt)}
                </time>
              )}

              <div className={MATCH_GRID_CLASS}>
                {isKnockoutPresentation ? (
                  <TeamDisplay
                    code={match.homeTeam.code}
                    name={match.homeTeam.name}
                    side="home"
                    compact
                  />
                ) : (
                  <div className="flex min-w-0 items-center justify-end gap-2.5 sm:gap-3">
                    <span className="truncate text-right text-base font-semibold text-foreground sm:text-lg">
                      {match.homeTeam.name}
                    </span>
                    <TeamFlag code={match.homeTeam.code} name={match.homeTeam.name} />
                  </div>
                )}

                {showMatchResult ? (
                  <MatchResultScore
                    isPendingLoad={isPendingLoad}
                    isFinished={isFinished}
                    realScore={realScore}
                  />
                ) : (
                  <PredictionInputs
                    homeGoals={homeGoals}
                    awayGoals={awayGoals}
                    onHomeGoalsChange={(v) => handleGoalsChange(v, awayGoals)}
                    onAwayGoalsChange={(v) => handleGoalsChange(homeGoals, v)}
                    rowIndex={rowIndex}
                    registerGoalInput={registerGoalInput}
                    onGoalKeyDown={onGoalKeyDown}
                    showSecondRoundInputs={showSecondRoundInputs}
                    matchTime={matchTime}
                    penaltyWinner={penaltyWinner}
                    onMatchTimeChange={
                      onMatchTimeChange != null ? handleMatchTimeChange : undefined
                    }
                    onPenaltyWinnerChange={onPenaltyWinnerChange}
                    presentation={presentation}
                  />
                )}

                {isKnockoutPresentation ? (
                  <TeamDisplay
                    code={match.awayTeam.code}
                    name={match.awayTeam.name}
                    side="away"
                    compact
                  />
                ) : (
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <TeamFlag code={match.awayTeam.code} name={match.awayTeam.name} />
                    <span className="truncate text-base font-semibold text-foreground sm:text-lg">
                      {match.awayTeam.name}
                    </span>
                  </div>
                )}
              </div>

              <div className={MATCH_PANEL_SLOT_CLASS}>
                {predictionsPanelProps != null && <PredictionsPanel {...predictionsPanelProps} />}
              </div>
            </div>

            {predictionsPanelProps != null && (
              <div className="flex justify-end sm:hidden">
                <PredictionsPanel {...predictionsPanelProps} />
              </div>
            )}
          </>
        )}

        {hasActionSlot && (
          <div className="flex flex-col gap-2 border-t border-white/8 pt-3">
            {stealAction != null && <StealMatchAction {...stealAction} />}
            {alterAction != null && <AlterMatchAction {...alterAction} />}
          </div>
        )}
      </div>
    </article>
  )
}
