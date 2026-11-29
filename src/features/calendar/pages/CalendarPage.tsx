import { useEffect, useRef, useState } from 'react'

import loginBackground from '@/assets/auth/login-background.png'
import { HomeSidebar } from '@/features/home/components/HomeSidebar'
import { LineupPicksBannerAction } from '@/features/lineup/components/LineupPicksBannerAction'
import { LineupPicksSection } from '@/features/lineup/components/LineupPicksSection'
import { LineupSectionView, resolveLineupSectionView } from '@/features/lineup/utils/resolveLineupSectionView'
import { useRankingList } from '@/features/leaderboard/hooks/useRankingList'
import { useSavePredictions } from '@/features/predictions/hooks/useSavePredictions'
import type { SavePredictionsRequest } from '@/features/predictions/types/prediction.types'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'

import { CalendarInitialLoader } from '../components/CalendarInitialLoader'
import { CalendarDateNav } from '../components/CalendarDateNav'
import { CalendarErrorState } from '../components/CalendarErrorState'
import { CalendarHeader } from '../components/CalendarHeader'
import { CalendarMatchList } from '../components/CalendarMatchList'
import { DayEventBanner } from '../components/DayEventBanner'
import { useCalendarPageQueries } from '../hooks/useCalendarPageQueries'
import type { DayEventContext } from '../types/match.types'
import { DayEventType } from '../types/dayEventType'
import { formatDayLabel, getTodayArgentinaDayKey } from '../utils/calendarDayUtils'
import { isMatchEditable } from '../utils/matchDisplayUtils'

const INTRO_MIN_MS = 1500

type DraftGoals = { homeGoals: string; awayGoals: string }

function useCalendarIntroLoader(isContentReady: boolean): boolean {
  // Si al montar el componente los datos ya están en caché, no mostrar el loader.
  const [show, setShow] = useState(!isContentReady)
  const startRef = useRef<number | null>(null)

  useEffect(() => {
    if (!show) return

    if (startRef.current == null) {
      startRef.current = Date.now()
    }

    const id = window.setInterval(() => {
      const elapsed = Date.now() - (startRef.current ?? Date.now())
      if (elapsed >= INTRO_MIN_MS && isContentReady) {
        setShow(false)
        window.clearInterval(id)
      }
    }, 50)

    return () => window.clearInterval(id)
  }, [isContentReady, show])

  return show
}

export function CalendarPage() {
  const {
    user,
    calendarData,
    predictionsData,
    lineupPicks,
    isError,
    isFetching,
    refetchFailed,
    dayEvent,
    isContentReady,
    isUserReady,
  } = useCalendarPageQueries()
  const rankingQuery = useRankingList()

  const showIntroLoader = useCalendarIntroLoader(isContentReady)

  const [selectedDayOverride, setSelectedDayOverride] = useState<string | null>(null)
  const [goalsDraft, setGoalsDraft] = useState<Record<string, DraftGoals>>({})
  const [pendingDay, setPendingDay] = useState<string | null>(null)

  const selectedDay = selectedDayOverride ?? calendarData?.initialDay ?? null

  const save = useSavePredictions()

  const isDirty =
    predictionsData != null &&
    Object.entries(goalsDraft).some(([matchId, draft]) => {
      const prediction = predictionsData.myPredictions.find((p) => p.matchId === matchId)
      const originalHome = String(prediction?.homeGoals ?? 0)
      const originalAway = String(prediction?.awayGoals ?? 0)
      return draft.homeGoals !== originalHome || draft.awayGoals !== originalAway
    })

  function handleGoalChange(matchId: string, homeGoals: string, awayGoals: string) {
    setGoalsDraft((prev) => ({ ...prev, [matchId]: { homeGoals, awayGoals } }))
  }

  function buildSaveBody(): SavePredictionsRequest {
    if (!predictionsData || !calendarData || selectedDay == null) return []
    const dayMatches = calendarData.byDay[selectedDay] ?? []
    return dayMatches
      .filter((m) => isMatchEditable(m))
      .map((match) => {
        const draft = goalsDraft[match.matchId]
        const prediction = predictionsData.myPredictions.find((p) => p.matchId === match.matchId)
        return {
          matchId: match.matchId,
          homeGoals: draft ? (parseInt(draft.homeGoals, 10) || 0) : (prediction?.homeGoals ?? 0),
          awayGoals: draft ? (parseInt(draft.awayGoals, 10) || 0) : (prediction?.awayGoals ?? 0),
        }
      })
  }

  function handleSave() {
    save.mutate(buildSaveBody(), {
      onSuccess: () => setGoalsDraft({}),
    })
  }

  function handleDayChangeRequest(dayKey: string) {
    if (isDirty) {
      setPendingDay(dayKey)
    } else {
      setSelectedDayOverride(dayKey)
      setGoalsDraft({})
    }
  }

  async function handlePopupSave() {
    const dayToNavigate = pendingDay
    try {
      await save.mutateAsync(buildSaveBody())
      setGoalsDraft({})
      setSelectedDayOverride(dayToNavigate)
    } catch {
      // error handled by the hook (toast)
    } finally {
      setPendingDay(null)
    }
  }

  function handlePopupDiscard() {
    setGoalsDraft({})
    setSelectedDayOverride(pendingDay)
    setPendingDay(null)
  }

  function handlePopupCancel() {
    setPendingDay(null)
  }

  const stealAllUsers =
    rankingQuery.isSuccess ? rankingQuery.data.map((player) => player.username) : undefined

  const content = (() => {
    if (isError) {
      return <CalendarErrorState isRetrying={isFetching} onRetry={refetchFailed} />
    }

    if (
      !isContentReady ||
      !calendarData ||
      !predictionsData ||
      !dayEvent ||
      !user ||
      selectedDay == null
    ) {
      return (
        <div className="min-h-0 flex-1" aria-busy="true" aria-label="Cargando calendario" />
      )
    }

    const dayMatches = calendarData.byDay[selectedDay] ?? []
    const hasPreKickoffMatches = dayMatches.some((m) => isMatchEditable(m))
    const todayKey = dayEvent.today
    const isViewingToday = selectedDay === todayKey
    const selectedDayEventType = dayEvent?.days?.[selectedDay]?.eventType
    const dayEventContext: DayEventContext | undefined =
      isViewingToday &&
      selectedDayEventType === DayEventType.Robo &&
      dayEvent?.stealContext != null
        ? {
            eventType: DayEventType.Robo,
            ...dayEvent.stealContext,
          }
        : undefined
    const alterContext =
      isViewingToday && dayEvent.alterContext?.currentUserCanAlter === true
        ? dayEvent.alterContext
        : undefined
    const showLineupPicksButton =
      selectedDayEventType === DayEventType.Jugadores &&
      lineupPicks != null &&
      resolveLineupSectionView({
        eventType: selectedDayEventType,
        selectedDay,
        todayKey,
        dayMatches,
      }) === LineupSectionView.Placeholder

    return (
      <div className="min-h-0 flex-1 overflow-y-auto">
        <CalendarDateNav
          selectedDay={selectedDay}
          sortedDays={calendarData.sortedDays}
          onDayChange={handleDayChangeRequest}
        />
        <DayEventBanner
          eventType={selectedDayEventType}
          trailingAction={
            showLineupPicksButton ? (
              <LineupPicksBannerAction
                eventType={selectedDayEventType}
                selectedDay={selectedDay}
                todayKey={todayKey}
                dayMatches={dayMatches}
                lineupPicks={lineupPicks}
              />
            ) : undefined
          }
        />
        <div className="px-4 pb-5 sm:px-8 sm:pb-6">
          <div className="mx-auto w-full max-w-5xl py-5 sm:py-6">
            <CalendarMatchList
              matches={dayMatches}
              myPredictions={predictionsData.myPredictions}
              allPredictions={predictionsData.allPredictions}
              currentUsername={user.username}
              goalsDraft={goalsDraft}
              onGoalChange={handleGoalChange}
              onSave={save.isPending ? undefined : handleSave}
              dayEventContext={dayEventContext}
              stealAllUsers={stealAllUsers}
              stealCalendarDate={dayEventContext != null ? selectedDay : undefined}
              myStealPick={predictionsData.myStealPick}
              allStealPicks={predictionsData.allStealPicks}
              allAlterPicks={predictionsData.allAlterPicks}
              alterContext={alterContext}
              alterAllUsers={stealAllUsers}
              alterCalendarDate={alterContext != null ? selectedDay : undefined}
              alterTodayDate={alterContext != null ? todayKey : undefined}
              myAlterPick={predictionsData.myAlterPick}
            />
            {hasPreKickoffMatches && (
              <div className="mx-auto mt-4 flex w-full justify-center sm:mt-5">
                <Button
                  type="button"
                  className="w-1/2 py-5 text-base font-bold shadow-lg"
                  onClick={handleSave}
                  disabled={save.isPending}
                >
                  Guardar predicciones
                </Button>
              </div>
            )}
          </div>
          <LineupPicksSection
            key={selectedDay}
            eventType={selectedDayEventType}
            selectedDay={selectedDay}
            todayKey={getTodayArgentinaDayKey()}
            dayMatches={dayMatches}
            lineupPicks={lineupPicks}
            currentUsername={user.username}
          />
        </div>
      </div>
    )
  })()

  const sidebar = isUserReady && user ? <HomeSidebar user={user} /> : undefined
  const matchCount =
    isContentReady && calendarData && selectedDay != null
      ? (calendarData.byDay[selectedDay]?.length ?? 0)
      : 0
  const dayLabel =
    isContentReady && selectedDay != null ? formatDayLabel(selectedDay) : 'Cargando...'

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

        <CalendarHeader dayLabel={dayLabel} matchCount={matchCount} />
        <main
          className="relative z-10 flex min-h-0 flex-1 flex-col"
          aria-label="Calendario de partidos"
        >
          {content}
        </main>
      </div>

      {showIntroLoader && <CalendarInitialLoader />}

      <Dialog
        open={pendingDay != null}
        onOpenChange={(open) => {
          if (!open) handlePopupCancel()
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cambios sin guardar</DialogTitle>
            <DialogDescription>
              Tenés cambios en las predicciones de este día. ¿Qué querés hacer antes de cambiar de
              día?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="border-white/15 text-foreground"
              onClick={handlePopupCancel}
            >
              Cancelar
            </Button>
            <Button type="button" variant="destructive" onClick={handlePopupDiscard}>
              Descartar
            </Button>
            <Button
              type="button"
              disabled={save.isPending}
              onClick={() => {
                void handlePopupSave()
              }}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
