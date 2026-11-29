import type { AlterPick } from '../types/prediction.types'
import { calculateCommonPoints } from './commonRule'

export type AlterMatchResult = {
  homeGoals: number
  awayGoals: number
}

export type AlterOutcome = 'unchanged' | 'destruction' | 'punishment'

export function resolveAlterOutcome(
  alterPick: AlterPick,
  matchResult: AlterMatchResult | undefined,
): AlterOutcome | null {
  if (
    alterPick.predictionOriginal == null ||
    alterPick.pointsCommon == null ||
    matchResult == null
  ) {
    return null
  }

  const pointsOriginal = calculateCommonPoints(
    alterPick.predictionOriginal.homeGoals,
    alterPick.predictionOriginal.awayGoals,
    matchResult.homeGoals,
    matchResult.awayGoals,
  )

  if (alterPick.pointsCommon === pointsOriginal) {
    return 'unchanged'
  }

  if (alterPick.pointsCommon < pointsOriginal) {
    return 'destruction'
  }

  return 'punishment'
}
