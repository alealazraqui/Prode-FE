import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { PredictionResponse } from '@/features/predictions/types/prediction.types'

import { MatchStatus, type Match } from '../types/match.types'
import { resolveMatchPredictions, shouldShowMatchResult } from './matchDisplayUtils'

const scheduledMatch: Match = {
  matchId: 'wc26-m001',
  homeTeam: { name: 'Argentina', code: 'AR' },
  awayTeam: { name: 'Brasil', code: 'BR' },
  homeGoals: null,
  awayGoals: null,
  kickoffAt: '2030-06-01T18:00:00.000Z',
  status: MatchStatus.Scheduled,
  round: 1,
}

const otherPrediction: PredictionResponse = {
  username: 'other.user',
  alias: 'Other',
  matchId: 'wc26-m001',
  homeGoals: 2,
  awayGoals: 1,
  updatedAt: '2026-06-01T12:00:00.000Z',
  pointsCommon: null,
}

const myPrediction: PredictionResponse = {
  username: 'me.user',
  alias: 'Me',
  matchId: 'wc26-m001',
  homeGoals: 1,
  awayGoals: 0,
  updatedAt: '2026-06-01T12:00:00.000Z',
  pointsCommon: null,
}

describe('matchDisplayUtils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not expose other users predictions before kickoff', () => {
    expect(shouldShowMatchResult(scheduledMatch)).toBe(false)

    const result = resolveMatchPredictions(
      scheduledMatch,
      [myPrediction],
      [myPrediction, otherPrediction],
      'me.user',
    )

    expect(result.myPrediction).toEqual(myPrediction)
    expect(result.othersPredictions).toEqual([])
  })

  it('exposes other users predictions after kickoff', () => {
    const startedMatch: Match = {
      ...scheduledMatch,
      kickoffAt: '2026-06-01T11:00:00.000Z',
    }

    expect(shouldShowMatchResult(startedMatch)).toBe(true)

    const result = resolveMatchPredictions(
      startedMatch,
      [myPrediction],
      [myPrediction, otherPrediction],
      'me.user',
    )

    expect(result.othersPredictions).toEqual([otherPrediction])
  })
})
