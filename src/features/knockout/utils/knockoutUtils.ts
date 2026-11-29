import { MatchRound, MatchStatus } from '@/features/calendar/types/match.types'
import type { Match } from '@/features/calendar/types/match.types'
import { sortMatchesByKickoff } from '@/features/calendar/utils/calendarDayUtils'
import { PREDICTIONS_MESSAGES } from '@/features/predictions/constants/predictions.constants'
import {
  MatchTime,
  type PenaltyWinner,
  type PredictionResponse,
  type SavePredictionItem,
} from '@/features/predictions/types/prediction.types'

import { KNOCKOUT_ROUND_LABELS } from '../constants/knockout.constants'
import type { KnockoutMatchesData, KnockoutRoundData } from '../types/knockout.types'

function isVisibleKnockoutMatch(match: Match): boolean {
  if (match.round === MatchRound.FirstRound) return false
  if (match.homeTeam.code == null || match.awayTeam.code == null) return false
  return true
}

function kickoffTime(match: Match): number {
  return new Date(match.kickoffAt).getTime()
}

function resolveActiveRound(rounds: KnockoutRoundData[]): number {
  if (rounds.length === 0) return MatchRound.RoundOf32

  let nearestScheduled: { round: number; kickoff: number } | null = null
  for (const round of rounds) {
    for (const match of round.matches) {
      if (match.status !== MatchStatus.Scheduled) continue
      const kickoff = kickoffTime(match)
      if (nearestScheduled == null || kickoff < nearestScheduled.kickoff) {
        nearestScheduled = { round: round.round, kickoff }
      }
    }
  }

  if (nearestScheduled != null) return nearestScheduled.round

  return rounds[rounds.length - 1].round
}

export function buildKnockoutData(allMatches: Match[]): KnockoutMatchesData {
  const visibleMatches = allMatches.filter(isVisibleKnockoutMatch)

  const matchesByRound = new Map<number, Match[]>()
  for (const match of visibleMatches) {
    const current = matchesByRound.get(match.round) ?? []
    current.push(match)
    matchesByRound.set(match.round, current)
  }

  const rounds: KnockoutRoundData[] = [...matchesByRound.keys()]
    .sort((a, b) => a - b)
    .map((round) => ({
      round,
      label: KNOCKOUT_ROUND_LABELS[round] ?? String(round),
      matches: sortMatchesByKickoff(matchesByRound.get(round) ?? []),
    }))

  return { rounds, activeRound: resolveActiveRound(rounds) }
}

type KnockoutGoalsDraft = { homeGoals: string; awayGoals: string }
type KnockoutSecondRoundDraft = { matchTime?: MatchTime; penaltyWinner?: PenaltyWinner }

export function isKnockoutMatchUnsaved(
  matchId: string,
  goalsDraft: Record<string, KnockoutGoalsDraft>,
  secondRoundDraft: Record<string, KnockoutSecondRoundDraft>,
  prediction: PredictionResponse | undefined,
): boolean {
  const goalsDraftEntry = goalsDraft[matchId]
  if (goalsDraftEntry != null) {
    const savedHome = prediction?.homeGoals != null ? String(prediction.homeGoals) : ''
    const savedAway = prediction?.awayGoals != null ? String(prediction.awayGoals) : ''
    if (goalsDraftEntry.homeGoals !== savedHome || goalsDraftEntry.awayGoals !== savedAway) {
      return true
    }
  }

  const secondRoundEntry = secondRoundDraft[matchId]
  if (
    secondRoundEntry?.matchTime != null &&
    secondRoundEntry.matchTime !== (prediction?.matchTime ?? undefined)
  ) {
    return true
  }

  if (
    secondRoundEntry?.penaltyWinner != null &&
    secondRoundEntry.penaltyWinner !== (prediction?.penaltyWinner ?? undefined)
  ) {
    return true
  }

  return false
}

export function hasKnockoutUnsavedChanges(
  matches: Match[],
  goalsDraft: Record<string, KnockoutGoalsDraft>,
  secondRoundDraft: Record<string, KnockoutSecondRoundDraft>,
  predictions: PredictionResponse[],
  isEditable: (match: Match) => boolean,
): boolean {
  return matches.some((match) => {
    if (!isEditable(match)) return false
    const prediction = predictions.find((item) => item.matchId === match.matchId)
    return isKnockoutMatchUnsaved(match.matchId, goalsDraft, secondRoundDraft, prediction)
  })
}

export function parseKnockoutGoalValue(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === '') return null
  const parsed = Number.parseInt(trimmed, 10)
  if (Number.isNaN(parsed) || parsed < 0) return null
  return parsed
}

export function areKnockoutGoalsComplete(homeGoals: string, awayGoals: string): boolean {
  return parseKnockoutGoalValue(homeGoals) != null && parseKnockoutGoalValue(awayGoals) != null
}

export function isKnockoutPredictionReadyToSave(input: {
  homeGoals: string
  awayGoals: string
  matchTime: MatchTime
  penaltyWinner?: PenaltyWinner
}): boolean {
  if (!areKnockoutGoalsComplete(input.homeGoals, input.awayGoals)) return false
  if (input.matchTime === MatchTime.Penales && input.penaltyWinner == null) return false
  return true
}

export function resolveKnockoutMatchTime(
  draftMatchTime: MatchTime | undefined,
  savedMatchTime: MatchTime | null | undefined,
): MatchTime {
  return draftMatchTime ?? savedMatchTime ?? MatchTime.TR
}

export function resolveKnockoutPenaltyWinner(
  matchTime: MatchTime | undefined,
  draftPenaltyWinner: PenaltyWinner | null | undefined,
  savedPenaltyWinner: PenaltyWinner | null | undefined,
): PenaltyWinner | undefined {
  if (matchTime !== MatchTime.Penales) return undefined
  return draftPenaltyWinner ?? savedPenaltyWinner ?? undefined
}

export function validateKnockoutSaveRequest(
  items: SavePredictionItem[],
  matches: Match[],
): string | null {
  const matchById = new Map(matches.map((match) => [match.matchId, match]))

  for (const item of items) {
    const match = matchById.get(item.matchId)
    if (match == null || match.round === MatchRound.FirstRound) continue

    if (item.matchTime == null) {
      return 'Seleccioná TR, TE o Penales para cada partido eliminatorio.'
    }

    if (item.matchTime === MatchTime.Penales) {
      if (item.penaltyWinner == null) {
        return PREDICTIONS_MESSAGES.SECOND_ROUND_PENALTY_WINNER_REQUIRED
      }
      if (item.homeGoals !== item.awayGoals) {
        return 'En penales el resultado debe ser empate.'
      }
      continue
    }

    if (item.penaltyWinner != null) {
      return 'El ganador en penales solo aplica cuando elegís Penales.'
    }

    if (item.homeGoals === item.awayGoals) {
      return PREDICTIONS_MESSAGES.SECOND_ROUND_TIE_ERROR
    }
  }

  return null
}
