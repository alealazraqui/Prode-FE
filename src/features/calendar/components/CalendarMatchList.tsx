import { useMemo } from 'react'

import type {
  AlterPick as PredictionAlterPick,
  MatchTime,
  MyAlterPick,
  PenaltyWinner,
  PredictionResponse,
  StealPick,
} from '@/features/predictions/types/prediction.types'

import type { KnockoutPlayerPick } from '@/features/knockoutLineup/types/knockoutLineup.types'

import { cn } from '@/shared/lib/utils'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { DayEventType } from '../types/dayEventType'
import { usePredictionGoalsNavigation } from '../hooks/usePredictionGoalsNavigation'
import type { AlterContext } from '../types/alter.types'
import type { DayEventContext, Match } from '../types/match.types'
import { MatchStatus } from '../types/match.types'
import { getStealVictimCandidates } from '../utils/getStealVictimCandidates'
import { isMatchEditable, resolveMatchPredictions } from '../utils/matchDisplayUtils'
import { resolveAlterAction } from '../utils/resolveAlterAction'

import { CalendarMatchRow, type CalendarMatchRowPresentation } from './CalendarMatchRow'
import type { StealMatchActionConfig } from './StealMatchAction'

type DraftGoals = { homeGoals: string; awayGoals: string }

type SecondRoundDraft = {
  matchTime?: MatchTime
  penaltyWinner?: PenaltyWinner
}

type CalendarMatchListProps = {
  matches: Match[]
  myPredictions: PredictionResponse[]
  allPredictions: PredictionResponse[]
  currentUsername: string
  goalsDraft: Record<string, DraftGoals>
  onGoalChange: (matchId: string, homeGoals: string, awayGoals: string) => void
  secondRoundDraft?: Record<string, SecondRoundDraft>
  onMatchTimeChange?: (matchId: string, matchTime: MatchTime) => void
  onPenaltyWinnerChange?: (matchId: string, penaltyWinner: PenaltyWinner) => void
  onSave?: () => void
  dayEventContext?: DayEventContext
  stealAllUsers?: string[]
  stealCalendarDate?: string
  myStealPick?: StealPick | null
  allStealPicks?: StealPick[]
  allAlterPicks?: PredictionAlterPick[]
  alterContext?: AlterContext
  alterAllUsers?: string[]
  alterCalendarDate?: string
  alterTodayDate?: string
  myAlterPick?: MyAlterPick | null
  presentation?: CalendarMatchRowPresentation
  myKnockoutLineupPicks?: KnockoutPlayerPick[]
  allStartedKnockoutLineupPicks?: KnockoutPlayerPick[]
}

function resolveStealAction(
  match: Match,
  dayEventContext: DayEventContext | undefined,
  stealAllUsers: string[] | undefined,
  stealCalendarDate: string | undefined,
  myStealPick: StealPick | null | undefined,
  currentUsername: string,
): StealMatchActionConfig | undefined {
  if (
    dayEventContext?.eventType !== DayEventType.Robo ||
    !dayEventContext.currentUserIsSteal ||
    stealAllUsers == null ||
    stealCalendarDate == null
  ) {
    return undefined
  }

  if (match.status === MatchStatus.Finished) {
    return undefined
  }

  if (!dayEventContext.availableMatchIds.includes(match.matchId)) {
    return undefined
  }

  const isAvailable = isMatchEditable(match)
  const currentPick =
    myStealPick?.matchId === match.matchId ? myStealPick.victimUsername : undefined

  if (myStealPick != null && myStealPick.matchId !== match.matchId) {
    return undefined
  }

  return {
    isAvailable,
    eligibleUsers: getStealVictimCandidates(
      stealAllUsers,
      dayEventContext.blockedUsernames,
      currentUsername,
      currentPick,
    ),
    currentPick,
    matchId: match.matchId,
    calendarDate: stealCalendarDate,
  }
}

export function CalendarMatchList({
  matches,
  myPredictions,
  allPredictions,
  currentUsername,
  goalsDraft,
  onGoalChange,
  secondRoundDraft,
  onMatchTimeChange,
  onPenaltyWinnerChange,
  onSave,
  dayEventContext,
  stealAllUsers,
  stealCalendarDate,
  myStealPick,
  allStealPicks,
  allAlterPicks,
  alterContext,
  alterAllUsers,
  alterCalendarDate,
  alterTodayDate,
  myAlterPick,
  presentation = 'default',
  myKnockoutLineupPicks = [],
  allStartedKnockoutLineupPicks = [],
}: CalendarMatchListProps) {
  const navigableRowIndices = useMemo(
    () =>
      matches
        .map((match, index) => ({ match, index }))
        .filter(({ match }) => isMatchEditable(match))
        .map(({ index }) => index),
    [matches],
  )

  const { registerGoalInput, handleGoalKeyDown } = usePredictionGoalsNavigation(
    navigableRowIndices,
    { onSubmit: onSave },
  )

  if (matches.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-base font-medium text-muted-foreground">{CALENDAR_MESSAGES.EMPTY_DAY}</p>
      </div>
    )
  }

  return (
    <>
      <ul
        className={cn(
          'mx-auto flex w-full max-w-5xl flex-col',
          presentation === 'knockout' ? 'gap-2.5 sm:gap-3' : 'gap-4 sm:gap-5',
        )}
        aria-label="Partidos del día"
      >
        {matches.map((match, rowIndex) => {
          const { myPrediction, othersPredictions } = resolveMatchPredictions(
            match,
            myPredictions,
            allPredictions,
            currentUsername,
          )
          const resolvedAlterAction = resolveAlterAction({
            match,
            alterContext,
            alterAllUsers,
            calendarDate: alterCalendarDate,
            todayDate: alterTodayDate,
            myAlterPick,
            currentUsername,
          })

          return (
            <li key={match.matchId}>
              <CalendarMatchRow
                match={match}
                rowIndex={rowIndex}
                myPrediction={myPrediction}
                othersPredictions={othersPredictions}
                registerGoalInput={registerGoalInput}
                onGoalKeyDown={handleGoalKeyDown}
                draftGoals={goalsDraft[match.matchId]}
                onGoalsChange={(home, away) => onGoalChange(match.matchId, home, away)}
                draftMatchTime={secondRoundDraft?.[match.matchId]?.matchTime}
                draftPenaltyWinner={secondRoundDraft?.[match.matchId]?.penaltyWinner}
                onMatchTimeChange={
                  onMatchTimeChange != null
                    ? (matchTime) => onMatchTimeChange(match.matchId, matchTime)
                    : undefined
                }
                onPenaltyWinnerChange={
                  onPenaltyWinnerChange != null
                    ? (penaltyWinner) => onPenaltyWinnerChange(match.matchId, penaltyWinner)
                    : undefined
                }
                stealAction={resolveStealAction(
                  match,
                  dayEventContext,
                  stealAllUsers,
                  stealCalendarDate,
                  myStealPick,
                  currentUsername,
                )}
                alterAction={resolvedAlterAction}
                allStealPicks={allStealPicks}
                allAlterPicks={allAlterPicks}
                presentation={presentation}
                myKnockoutLineupPicks={myKnockoutLineupPicks}
                allStartedKnockoutLineupPicks={allStartedKnockoutLineupPicks}
                currentUsername={currentUsername}
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}
