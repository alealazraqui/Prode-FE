import { beforeEach, describe, expect, it, vi } from 'vitest'

import { MatchRound, MatchStatus, type Match } from '@/features/calendar/types/match.types'
import { httpClient } from '@/shared/api/httpClient'

import { KNOCKOUT_API_ROUTES, KNOCKOUT_MESSAGES } from '../constants/knockout.constants'
import { knockoutService } from './knockoutService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)

const sampleKnockoutMatches: Match[] = [
  {
    matchId: 'ko-r32-1',
    homeTeam: { name: 'Argentina', code: 'AR' },
    awayTeam: { name: 'Australia', code: 'AU' },
    homeGoals: 2,
    awayGoals: 1,
    kickoffAt: '2026-07-01T18:00:00.000Z',
    status: MatchStatus.Finished,
    round: MatchRound.RoundOf32,
  },
  {
    matchId: 'ko-r16-1',
    homeTeam: { name: 'Brasil', code: 'BR' },
    awayTeam: { name: 'Francia', code: 'FR' },
    homeGoals: 1,
    awayGoals: 0,
    kickoffAt: '2026-07-05T18:00:00.000Z',
    status: MatchStatus.Finished,
    round: MatchRound.RoundOf16,
  },
]

describe('knockoutService.getMatches', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /matches and returns knockout rounds built from the response', async () => {
    getMock.mockResolvedValueOnce({
      data: sampleKnockoutMatches,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await knockoutService.getMatches()

    expect(getMock).toHaveBeenCalledWith(KNOCKOUT_API_ROUTES.MATCHES)
    expect(result.rounds.map((round) => round.round)).toEqual([
      MatchRound.RoundOf32,
      MatchRound.RoundOf16,
    ])
    expect(result.rounds[0].matches.map((m) => m.matchId)).toEqual(['ko-r32-1'])
    expect(result.activeRound).toBe(MatchRound.RoundOf16)
  })

  it('filters out first-round and incomplete-bracket matches before building rounds', async () => {
    const mixedMatches: Match[] = [
      ...sampleKnockoutMatches,
      {
        matchId: 'r1',
        homeTeam: { name: 'México', code: 'MX' },
        awayTeam: { name: 'Polonia', code: 'PL' },
        homeGoals: null,
        awayGoals: null,
        kickoffAt: '2026-06-11T21:00:00.000Z',
        status: MatchStatus.Scheduled,
        round: MatchRound.FirstRound,
      },
      {
        matchId: 'tbd',
        homeTeam: { name: 'Por definir', code: null },
        awayTeam: { name: 'España', code: 'ES' },
        homeGoals: null,
        awayGoals: null,
        kickoffAt: '2026-07-10T18:00:00.000Z',
        status: MatchStatus.Scheduled,
        round: MatchRound.QuarterFinal,
      },
    ]

    getMock.mockResolvedValueOnce({
      data: mixedMatches,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await knockoutService.getMatches()

    const visibleIds = result.rounds.flatMap((round) => round.matches.map((m) => m.matchId))
    expect(visibleIds).toEqual(['ko-r32-1', 'ko-r16-1'])
  })

  it('returns empty rounds when API returns no matches', async () => {
    getMock.mockResolvedValueOnce({
      data: [],
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await knockoutService.getMatches()

    expect(result.rounds).toEqual([])
    expect(result.activeRound).toBe(MatchRound.RoundOf32)
  })

  it('throws fixed message when API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(knockoutService.getMatches()).rejects.toThrow(KNOCKOUT_MESSAGES.LOAD_ERROR)
  })

  it('throws fixed message on network or server errors', async () => {
    getMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(knockoutService.getMatches()).rejects.toThrow(KNOCKOUT_MESSAGES.LOAD_ERROR)
  })
})
