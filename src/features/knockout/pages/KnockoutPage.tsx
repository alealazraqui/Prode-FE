import { useEffect, useRef, useState } from 'react'
import { Swords } from 'lucide-react'

import loginBackground from '@/assets/auth/login-background.png'
import { CalendarMatchList } from '@/features/calendar/components/CalendarMatchList'
import { isMatchEditable } from '@/features/calendar/utils/matchDisplayUtils'
import { HomeSidebar } from '@/features/home/components/HomeSidebar'
import { KnockoutLineupButton } from '@/features/knockoutLineup/components/KnockoutLineupButton'
import { KnockoutLineupDialog } from '@/features/knockoutLineup/components/KnockoutLineupDialog'
import { KNOCKOUT_LINEUP_MESSAGES } from '@/features/knockoutLineup/constants/knockoutLineup.constants'
import { useKnockoutLineupPicks } from '@/features/knockoutLineup/hooks/useKnockoutLineupPicks'
import { useSavePredictions } from '@/features/predictions/hooks/useSavePredictions'
import { usePredictions } from '@/features/predictions/hooks/usePredictions'
import {
  MatchTime,
  MatchTime as MatchTimeValues,
  type PenaltyWinner,
  type PredictionResponse,
  type SavePredictionItem,
  type SavePredictionsRequest,
} from '@/features/predictions/types/prediction.types'
import { useCurrentUser } from '@/features/user/hooks/useCurrentUser'
import { Button } from '@/shared/components/ui/button'
import { toast } from '@/shared/lib/toast'

import { KnockoutInitialLoader } from '../components/KnockoutInitialLoader'
import { KnockoutRoundNav } from '../components/KnockoutRoundNav'
import { KNOCKOUT_LABELS, KNOCKOUT_MESSAGES } from '../constants/knockout.constants'
import { useKnockoutMatches } from '../hooks/useKnockoutMatches'
import {
  hasKnockoutUnsavedChanges,
  isKnockoutMatchUnsaved,
  isKnockoutPredictionReadyToSave,
  parseKnockoutGoalValue,
  resolveKnockoutMatchTime,
  resolveKnockoutPenaltyWinner,
  validateKnockoutSaveRequest,
} from '../utils/knockoutUtils'

const KNOCKOUT_INTRO_MIN_MS = 3000

function useKnockoutIntroLoader(isContentReady: boolean): boolean {
  const [show, setShow] = useState(!isContentReady)
  const startRef = useRef<number | null>(null)

  useEffect(() => {
    if (!show) return

    if (startRef.current == null) {
      startRef.current = Date.now()
    }

    const id = window.setInterval(() => {
      const elapsed = Date.now() - (startRef.current ?? Date.now())
      if (elapsed >= KNOCKOUT_INTRO_MIN_MS && isContentReady) {
        setShow(false)
        window.clearInterval(id)
      }
    }, 50)

    return () => window.clearInterval(id)
  }, [isContentReady, show])

  return show
}

type DraftGoals = { homeGoals: string; awayGoals: string }

type SecondRoundDraft = {
  matchTime?: MatchTime
  penaltyWinner?: PenaltyWinner
}

export function KnockoutPage() {
  const userQuery = useCurrentUser()
  const knockoutQuery = useKnockoutMatches()
  const predictionsQuery = usePredictions()
  const lineupPicksQuery = useKnockoutLineupPicks()
  const save = useSavePredictions()

  const user = userQuery.isSuccess ? userQuery.data : undefined
  const data = knockoutQuery.isSuccess ? knockoutQuery.data : undefined
  const predictionsData = predictionsQuery.isSuccess ? predictionsQuery.data : undefined
  const lineupPicksData = lineupPicksQuery.isSuccess ? lineupPicksQuery.data : undefined

  const isError =
    userQuery.isError ||
    knockoutQuery.isError ||
    predictionsQuery.isError ||
    lineupPicksQuery.isError
  const isFetching =
    userQuery.isFetching ||
    knockoutQuery.isFetching ||
    predictionsQuery.isFetching ||
    lineupPicksQuery.isFetching
  const isContentReady =
    user != null && data != null && predictionsData != null && lineupPicksData != null

  const showIntroLoader = useKnockoutIntroLoader(isContentReady)

  const refetchFailed = () => {
    if (userQuery.isError) void userQuery.refetch()
    if (knockoutQuery.isError) void knockoutQuery.refetch()
    if (predictionsQuery.isError) void predictionsQuery.refetch()
    if (lineupPicksQuery.isError) void lineupPicksQuery.refetch()
  }

  const [selectedRoundOverride, setSelectedRoundOverride] = useState<number | null>(null)
  const [lineupDialogOpen, setLineupDialogOpen] = useState(false)
  const [goalsDraft, setGoalsDraft] = useState<Record<string, DraftGoals>>({})
  const [secondRoundDraft, setSecondRoundDraft] = useState<Record<string, SecondRoundDraft>>({})
  const selectedRound = selectedRoundOverride ?? data?.activeRound ?? null

  function handleGoalChange(matchId: string, homeGoals: string, awayGoals: string) {
    setGoalsDraft((prev) => ({ ...prev, [matchId]: { homeGoals, awayGoals } }))
  }

  function handleMatchTimeChange(matchId: string, matchTime: MatchTime) {
    setSecondRoundDraft((prev) => {
      const current = prev[matchId] ?? {}
      const next: SecondRoundDraft = { ...current, matchTime }
      if (matchTime !== MatchTimeValues.Penales) {
        delete next.penaltyWinner
      }
      return { ...prev, [matchId]: next }
    })
  }

  function handlePenaltyWinnerChange(matchId: string, penaltyWinner: PenaltyWinner) {
    setSecondRoundDraft((prev) => ({
      ...prev,
      [matchId]: { ...prev[matchId], penaltyWinner },
    }))
  }

  const currentRoundData =
    selectedRound != null ? data?.rounds.find((round) => round.round === selectedRound) : undefined
  const roundMatches = currentRoundData?.matches ?? []
  const hasEditableMatches = roundMatches.some(isMatchEditable)
  const isDirty =
    predictionsData != null &&
    hasKnockoutUnsavedChanges(
      roundMatches,
      goalsDraft,
      secondRoundDraft,
      predictionsData.myPredictions,
      isMatchEditable,
    )

  function handleRoundChange(round: number) {
    setSelectedRoundOverride(round)
    setGoalsDraft({})
    setSecondRoundDraft({})
  }

  function resolveDisplayedGoals(
    draft: DraftGoals | undefined,
    prediction: PredictionResponse | undefined,
  ): { homeGoals: string; awayGoals: string } {
    if (draft != null) return draft
    if (prediction?.homeGoals != null && prediction.awayGoals != null) {
      return {
        homeGoals: String(prediction.homeGoals),
        awayGoals: String(prediction.awayGoals),
      }
    }
    return { homeGoals: '', awayGoals: '' }
  }

  function buildSaveBody(): SavePredictionsRequest {
    if (!predictionsData) return []

    return roundMatches.flatMap((match) => {
      if (!isMatchEditable(match)) return []

      const prediction = predictionsData.myPredictions.find((p) => p.matchId === match.matchId)
      if (!isKnockoutMatchUnsaved(match.matchId, goalsDraft, secondRoundDraft, prediction)) {
        return []
      }

      const draft = goalsDraft[match.matchId]
      const secondRound = secondRoundDraft[match.matchId]
      const displayed = resolveDisplayedGoals(draft, prediction)
      const matchTime = resolveKnockoutMatchTime(secondRound?.matchTime, prediction?.matchTime)
      const penaltyWinner = resolveKnockoutPenaltyWinner(
        matchTime,
        secondRound?.penaltyWinner,
        prediction?.penaltyWinner,
      )

      if (
        !isKnockoutPredictionReadyToSave({
          homeGoals: displayed.homeGoals,
          awayGoals: displayed.awayGoals,
          matchTime,
          penaltyWinner,
        })
      ) {
        return []
      }

      const homeGoals = parseKnockoutGoalValue(displayed.homeGoals)
      const awayGoals = parseKnockoutGoalValue(displayed.awayGoals)
      if (homeGoals == null || awayGoals == null) return []

      const item: SavePredictionItem = {
        matchId: match.matchId,
        homeGoals,
        awayGoals,
        matchTime,
      }

      if (penaltyWinner != null) {
        item.penaltyWinner = penaltyWinner
      }

      return [item]
    })
  }

  async function handleSave() {
    const body = buildSaveBody()
    if (body.length === 0) return

    const validationError = validateKnockoutSaveRequest(body, roundMatches)
    if (validationError != null) {
      toast.error(validationError)
      return
    }

    try {
      await save.mutateAsync(body)
      setGoalsDraft({})
      setSecondRoundDraft({})
    } catch {
      // El hook ya muestra el toast de error.
    }
  }

  const roundLabel = isContentReady ? (currentRoundData?.label ?? '') : 'Cargando...'

  const content = (() => {
    if (isError) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-base font-medium text-foreground">{KNOCKOUT_MESSAGES.LOAD_ERROR}</p>
          <Button disabled={isFetching} onClick={refetchFailed} type="button" variant="outline">
            {isFetching ? 'Reintentando...' : 'Reintentar'}
          </Button>
        </div>
      )
    }

    if (!isContentReady || !data || !user || !predictionsData || selectedRound == null) {
      return (
        <div className="min-h-0 flex-1" aria-busy="true" aria-label="Cargando eliminatorias" />
      )
    }

    return (
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-4 pt-4 sm:px-8">
          <div className="mb-3 flex justify-center">
            <KnockoutLineupButton
              className="h-11 w-full max-w-md text-sm sm:h-12 sm:text-base"
              label={KNOCKOUT_LINEUP_MESSAGES.SELECT_PLAYERS_CTA}
              onClick={() => setLineupDialogOpen(true)}
            />
          </div>
        </div>
        <KnockoutRoundNav
          activeRound={selectedRound}
          rounds={data.rounds}
          onRoundChange={handleRoundChange}
          className="pt-0"
        />
        <div className="px-4 pb-4 sm:px-8 sm:pb-5">
          <div className="mx-auto w-full max-w-4xl py-3 sm:py-4">
            <CalendarMatchList
              matches={roundMatches}
              myPredictions={predictionsData.myPredictions}
              allPredictions={predictionsData.allPredictions}
              currentUsername={user.username}
              goalsDraft={goalsDraft}
              onGoalChange={handleGoalChange}
              secondRoundDraft={secondRoundDraft}
              onMatchTimeChange={handleMatchTimeChange}
              onPenaltyWinnerChange={handlePenaltyWinnerChange}
              onSave={isDirty && !save.isPending ? handleSave : undefined}
              presentation="knockout"
              myKnockoutLineupPicks={lineupPicksData.myPicks}
              allStartedKnockoutLineupPicks={lineupPicksData.allStartedPicks}
            />
            {hasEditableMatches && (
              <div className="mx-auto mt-4 flex w-full justify-center sm:mt-5">
                <Button
                  type="button"
                  className="h-11 w-full max-w-md rounded-lg text-base font-bold shadow-[0_10px_28px_rgba(234,179,8,0.22)]"
                  onClick={handleSave}
                  disabled={save.isPending || !isDirty}
                >
                  Guardar predicciones
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  })()

  const sidebar = user != null ? <HomeSidebar user={user} /> : undefined

  return (
    <div className="flex min-h-svh bg-[#0a0a0a]">
      {sidebar}
      <div className="relative flex min-h-svh min-w-0 flex-1 flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
          style={{ backgroundImage: `url(${loginBackground})` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,10,10,0.15) 0%, rgba(10,10,10,0.35) 40%, rgba(10,10,10,0.52) 100%)',
          }}
        />

        <div
          className="relative z-10 flex shrink-0 items-center justify-between border-b px-4 py-3 backdrop-blur-sm"
          style={{
            borderColor: 'rgba(34,197,94,0.2)',
            background:
              'linear-gradient(90deg, rgba(34,197,94,0.12) 0%, rgba(10,10,10,0.85) 55%, transparent 100%)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Swords
              size={17}
              className="shrink-0 text-primary"
              style={{ filter: 'drop-shadow(0 0 4px rgba(234,179,8,0.5))' }}
            />
            <div className="min-w-0">
              <h1
                className="text-base font-black tracking-[0.2em] uppercase"
                style={{
                  background: 'linear-gradient(90deg, #22c55e 0%, #eab308 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {KNOCKOUT_LABELS.PAGE_TITLE}
              </h1>
              <p className="truncate text-xs capitalize text-muted-foreground">{roundLabel}</p>
            </div>
          </div>
        </div>

        {isContentReady && selectedRound != null && lineupPicksData != null ? (
          <KnockoutLineupDialog
            open={lineupDialogOpen}
            onOpenChange={setLineupDialogOpen}
            round={selectedRound}
            roundLabel={roundLabel}
            matches={roundMatches}
            myPicks={lineupPicksData.myPicks}
          />
        ) : null}

        <main
          className="relative z-10 flex min-h-0 flex-1 flex-col"
          aria-label="Rondas eliminatorias"
        >
          {content}
        </main>
      </div>

      {showIntroLoader && <KnockoutInitialLoader />}
    </div>
  )
}
