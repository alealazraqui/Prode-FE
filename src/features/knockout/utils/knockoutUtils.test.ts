import { describe, expect, it } from 'vitest'

import { MatchRound, MatchStatus } from '@/features/calendar/types/match.types'
import type { Match } from '@/features/calendar/types/match.types'

import { MatchTime } from '@/features/predictions/types/prediction.types'

import {
  buildKnockoutData,
  isKnockoutMatchUnsaved,
  isKnockoutPredictionReadyToSave,
  parseKnockoutGoalValue,
  resolveKnockoutMatchTime,
  resolveKnockoutPenaltyWinner,
  validateKnockoutSaveRequest,
} from './knockoutUtils'

function makeMatch(overrides: Partial<Match>): Match {
  return {
    matchId: 'm-1',
    homeTeam: { name: 'Home', code: 'HM' },
    awayTeam: { name: 'Away', code: 'AW' },
    homeGoals: 1,
    awayGoals: 0,
    kickoffAt: '2026-07-01T18:00:00.000Z',
    status: MatchStatus.Finished,
    round: MatchRound.RoundOf32,
    ...overrides,
  }
}

describe('buildKnockoutData', () => {
  it('excluye los partidos de primera ronda', () => {
    const matches = [
      makeMatch({ matchId: 'r1', round: MatchRound.FirstRound }),
      makeMatch({ matchId: 'r2', round: MatchRound.RoundOf32 }),
    ]

    const result = buildKnockoutData(matches)

    const allMatchIds = result.rounds.flatMap((round) => round.matches.map((m) => m.matchId))
    expect(allMatchIds).toEqual(['r2'])
    expect(result.rounds.some((round) => round.round === MatchRound.FirstRound)).toBe(false)
  })

  it('ordena partidos de una ronda por fecha/hora ascendente', () => {
    const matches = [
      makeMatch({
        matchId: 'later',
        round: MatchRound.RoundOf32,
        kickoffAt: '2026-06-30T02:00:00.000Z',
        status: MatchStatus.Scheduled,
      }),
      makeMatch({
        matchId: 'earlier',
        round: MatchRound.RoundOf32,
        kickoffAt: '2026-06-28T23:00:00.000Z',
        status: MatchStatus.Scheduled,
      }),
      makeMatch({
        matchId: 'middle',
        round: MatchRound.RoundOf32,
        kickoffAt: '2026-06-29T21:00:00.000Z',
        status: MatchStatus.Scheduled,
      }),
    ]

    const result = buildKnockoutData(matches)
    const roundOf32 = result.rounds.find((round) => round.round === MatchRound.RoundOf32)

    expect(roundOf32?.matches.map((match) => match.matchId)).toEqual([
      'earlier',
      'middle',
      'later',
    ])
  })

  it('excluye partidos cuyas llaves no tienen equipos definidos (code null)', () => {
    const matches = [
      makeMatch({ matchId: 'ok', round: MatchRound.RoundOf16 }),
      makeMatch({
        matchId: 'no-home',
        round: MatchRound.RoundOf16,
        homeTeam: { name: 'Por definir', code: null },
      }),
      makeMatch({
        matchId: 'no-away',
        round: MatchRound.RoundOf16,
        awayTeam: { name: 'Por definir', code: null },
      }),
    ]

    const result = buildKnockoutData(matches)

    const visibleIds = result.rounds.flatMap((round) => round.matches.map((m) => m.matchId))
    expect(visibleIds).toEqual(['ok'])
  })

  it('ordena los partidos por kickoffAt ascendente dentro de cada ronda', () => {
    const matches = [
      makeMatch({
        matchId: 'late',
        round: MatchRound.QuarterFinal,
        kickoffAt: '2026-07-05T22:00:00.000Z',
      }),
      makeMatch({
        matchId: 'early',
        round: MatchRound.QuarterFinal,
        kickoffAt: '2026-07-05T18:00:00.000Z',
      }),
    ]

    const result = buildKnockoutData(matches)

    const quarter = result.rounds.find((round) => round.round === MatchRound.QuarterFinal)
    expect(quarter?.matches.map((m) => m.matchId)).toEqual(['early', 'late'])
  })

  it('arma solo las rondas con al menos un partido visible, ordenadas ascendentemente', () => {
    const matches = [
      makeMatch({ matchId: 'qf', round: MatchRound.QuarterFinal }),
      makeMatch({ matchId: 'r32', round: MatchRound.RoundOf32 }),
    ]

    const result = buildKnockoutData(matches)

    expect(result.rounds.map((round) => round.round)).toEqual([
      MatchRound.RoundOf32,
      MatchRound.QuarterFinal,
    ])
  })

  it('activeRound es la ronda con el partido scheduled más próximo', () => {
    const matches = [
      makeMatch({
        matchId: 'finished',
        round: MatchRound.RoundOf32,
        status: MatchStatus.Finished,
        kickoffAt: '2026-07-01T18:00:00.000Z',
      }),
      makeMatch({
        matchId: 'next',
        round: MatchRound.QuarterFinal,
        status: MatchStatus.Scheduled,
        kickoffAt: '2026-07-09T18:00:00.000Z',
      }),
      makeMatch({
        matchId: 'later',
        round: MatchRound.SemiFinal,
        status: MatchStatus.Scheduled,
        kickoffAt: '2026-07-12T18:00:00.000Z',
      }),
    ]

    const result = buildKnockoutData(matches)

    expect(result.activeRound).toBe(MatchRound.QuarterFinal)
  })

  it('si todas las rondas terminaron, activeRound es la última con partidos', () => {
    const matches = [
      makeMatch({ matchId: 'r32', round: MatchRound.RoundOf32, status: MatchStatus.Finished }),
      makeMatch({ matchId: 'r16', round: MatchRound.RoundOf16, status: MatchStatus.Finished }),
    ]

    const result = buildKnockoutData(matches)

    expect(result.activeRound).toBe(MatchRound.RoundOf16)
  })
})

describe('validateKnockoutSaveRequest', () => {
  const knockoutMatch = makeMatch({ matchId: 'wc26-m073', round: MatchRound.RoundOf32 })

  it('requires matchTime for knockout matches', () => {
    expect(
      validateKnockoutSaveRequest(
        [{ matchId: 'wc26-m073', homeGoals: 1, awayGoals: 0 }],
        [knockoutMatch],
      ),
    ).toContain('TR, TE o Penales')
  })

  it('requires penaltyWinner when matchTime is Penales', () => {
    expect(
      validateKnockoutSaveRequest(
        [{ matchId: 'wc26-m073', homeGoals: 1, awayGoals: 1, matchTime: MatchTime.Penales }],
        [knockoutMatch],
      ),
    ).toContain('penales')
  })

  it('accepts valid Penales predictions', () => {
    expect(
      validateKnockoutSaveRequest(
        [
          {
            matchId: 'wc26-m073',
            homeGoals: 1,
            awayGoals: 1,
            matchTime: MatchTime.Penales,
            penaltyWinner: 'home',
          },
        ],
        [knockoutMatch],
      ),
    ).toBeNull()
  })

  it('rejects penaltyWinner when matchTime is TR or TE', () => {
    expect(
      validateKnockoutSaveRequest(
        [
          {
            matchId: 'wc26-m073',
            homeGoals: 2,
            awayGoals: 1,
            matchTime: MatchTime.TR,
            penaltyWinner: 'home',
          },
        ],
        [knockoutMatch],
      ),
    ).toContain('solo aplica')
  })
})

describe('isKnockoutMatchUnsaved', () => {
  it('returns false when drafts match saved predictions', () => {
    expect(
      isKnockoutMatchUnsaved(
        'wc26-m073',
        { 'wc26-m073': { homeGoals: '2', awayGoals: '0' } },
        { 'wc26-m073': { matchTime: MatchTime.TR } },
        {
          matchId: 'wc26-m073',
          homeGoals: 2,
          awayGoals: 0,
          matchTime: MatchTime.TR,
        } as never,
      ),
    ).toBe(false)
  })

  it('returns true when goals differ from saved predictions', () => {
    expect(
      isKnockoutMatchUnsaved(
        'wc26-m073',
        { 'wc26-m073': { homeGoals: '3', awayGoals: '0' } },
        {},
        {
          matchId: 'wc26-m073',
          homeGoals: 2,
          awayGoals: 0,
          matchTime: MatchTime.TR,
        } as never,
      ),
    ).toBe(true)
  })
})

describe('parseKnockoutGoalValue', () => {
  it('returns null for empty values', () => {
    expect(parseKnockoutGoalValue('')).toBeNull()
    expect(parseKnockoutGoalValue('   ')).toBeNull()
  })

  it('parses valid goal counts', () => {
    expect(parseKnockoutGoalValue('2')).toBe(2)
    expect(parseKnockoutGoalValue('0')).toBe(0)
  })
})

describe('isKnockoutPredictionReadyToSave', () => {
  it('requires both goals before saving', () => {
    expect(
      isKnockoutPredictionReadyToSave({
        homeGoals: '2',
        awayGoals: '',
        matchTime: MatchTime.TR,
      }),
    ).toBe(false)
    expect(
      isKnockoutPredictionReadyToSave({
        homeGoals: '2',
        awayGoals: '1',
        matchTime: MatchTime.TR,
      }),
    ).toBe(true)
  })

  it('requires penalty winner for Penales', () => {
    expect(
      isKnockoutPredictionReadyToSave({
        homeGoals: '1',
        awayGoals: '1',
        matchTime: MatchTime.Penales,
      }),
    ).toBe(false)
  })
})

describe('resolveKnockoutMatchTime', () => {
  it('defaults to TR when draft and saved values are missing', () => {
    expect(resolveKnockoutMatchTime(undefined, undefined)).toBe(MatchTime.TR)
  })

  it('prefers draft over saved and default', () => {
    expect(resolveKnockoutMatchTime(MatchTime.TE, MatchTime.TR)).toBe(MatchTime.TE)
  })

  it('uses saved matchTime before default TR', () => {
    expect(resolveKnockoutMatchTime(undefined, MatchTime.Penales)).toBe(MatchTime.Penales)
  })
})

describe('resolveKnockoutPenaltyWinner', () => {
  it('cleans penalty winner when matchTime changes from Penales to TR or TE', () => {
    expect(resolveKnockoutPenaltyWinner(MatchTime.TR, 'home', 'away')).toBeUndefined()
    expect(resolveKnockoutPenaltyWinner(MatchTime.TE, undefined, 'away')).toBeUndefined()
  })

  it('keeps the draft or saved penalty winner only for Penales', () => {
    expect(resolveKnockoutPenaltyWinner(MatchTime.Penales, 'home', 'away')).toBe('home')
    expect(resolveKnockoutPenaltyWinner(MatchTime.Penales, undefined, 'away')).toBe('away')
  })
})
