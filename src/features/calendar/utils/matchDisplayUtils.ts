import type { PredictionResponse } from '@/features/predictions/types/prediction.types'
import { isPostKickoff } from '@/features/predictions/utils/isPostKickoff'

import { MatchStatus, type Match } from '../types/match.types'

/** Resultado cargado (status=2) tiene prioridad sobre la hora de kickoff. */
export function shouldShowMatchResult(match: Match): boolean {
  return match.status === MatchStatus.Finished || isPostKickoff(match.kickoffAt)
}

export function isMatchEditable(match: Match): boolean {
  return match.status !== MatchStatus.Finished && !isPostKickoff(match.kickoffAt)
}

export function resolveMatchPredictions(
  match: Match,
  myPredictions: PredictionResponse[],
  allPredictions: PredictionResponse[],
  currentUsername: string,
): { myPrediction?: PredictionResponse; othersPredictions: PredictionResponse[] } {
  const myPrediction = myPredictions.find((prediction) => prediction.matchId === match.matchId)
  const canSeeOthersPredictions = shouldShowMatchResult(match)
  const othersPredictions = canSeeOthersPredictions
    ? allPredictions.filter(
        (prediction) =>
          prediction.matchId === match.matchId && prediction.username !== currentUsername,
      )
    : []

  return { myPrediction, othersPredictions }
}
