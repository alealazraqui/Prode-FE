import { describe, expect, it } from 'vitest'

import type { PredictionResponse } from '../types/prediction.types'
import { sortPredictionsByPointsAndAlias } from './sortPredictionsByPointsAndAlias'

function prediction(
  alias: string,
  pointsCommon: number | null,
  username = alias.toLowerCase(),
): PredictionResponse {
  return {
    username,
    alias,
    matchId: 'wc26-m001',
    homeGoals: 0,
    awayGoals: 0,
    updatedAt: '2026-06-01T12:00:00.000Z',
    pointsCommon,
  }
}

describe('sortPredictionsByPointsAndAlias', () => {
  it('sorts by points descending', () => {
    const input = [prediction('Bravo', 1), prediction('Alpha', 3), prediction('Charlie', 0)]

    const result = sortPredictionsByPointsAndAlias(input)

    expect(result.map((item) => item.alias)).toEqual(['Alpha', 'Bravo', 'Charlie'])
  })

  it('sorts by alias when points are equal', () => {
    const input = [prediction('Zeta', 2), prediction('Alpha', 2), prediction('Beta', 2)]

    const result = sortPredictionsByPointsAndAlias(input)

    expect(result.map((item) => item.alias)).toEqual(['Alpha', 'Beta', 'Zeta'])
  })

  it('treats null points as lower than scored predictions', () => {
    const input = [prediction('Alpha', null), prediction('Beta', 1)]

    const result = sortPredictionsByPointsAndAlias(input)

    expect(result.map((item) => item.alias)).toEqual(['Beta', 'Alpha'])
  })

  it('sorts by total points including knockout pick bonus', () => {
    const input = [
      prediction('Bravo', 1, 'bravo'),
      prediction('Alpha', 1, 'alpha'),
      prediction('Charlie', 3, 'charlie'),
    ]
    const knockoutPickPointsByUsername = new Map([
      ['alpha', 1],
      ['bravo', 0],
    ])

    const result = sortPredictionsByPointsAndAlias(input, knockoutPickPointsByUsername)

    expect(result.map((item) => item.alias)).toEqual(['Charlie', 'Alpha', 'Bravo'])
  })
})
