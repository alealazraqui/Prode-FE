import type { PredictionResponse } from '../types/prediction.types'

export function getPredictionTotalPoints(
  prediction: PredictionResponse,
  knockoutPickPointsByUsername?: Map<string, number>,
): number {
  if (prediction.pointsCommon == null) return -1

  const knockoutBonus = knockoutPickPointsByUsername?.get(prediction.username) ?? 0
  return prediction.pointsCommon + knockoutBonus
}

export function sortPredictionsByPointsAndAlias(
  predictions: PredictionResponse[],
  knockoutPickPointsByUsername?: Map<string, number>,
): PredictionResponse[] {
  return [...predictions].sort((a, b) => {
    const pointsA = getPredictionTotalPoints(a, knockoutPickPointsByUsername)
    const pointsB = getPredictionTotalPoints(b, knockoutPickPointsByUsername)

    if (pointsA !== pointsB) {
      return pointsB - pointsA
    }

    return a.alias.localeCompare(b.alias, 'es', { sensitivity: 'base' })
  })
}
