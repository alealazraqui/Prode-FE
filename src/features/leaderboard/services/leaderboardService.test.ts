import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { LEADERBOARD_API_ROUTES, LEADERBOARD_MESSAGES } from '../constants/leaderboard.constants'
import { leaderboardService } from './leaderboardService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)

describe('leaderboardService.getRankingList', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /users and returns players sorted by rankingPosition ascending', async () => {
    const unsorted = [
      { username: 'b', alias: 'B', rankingPosition: 2, score: 10, rankingDif: 0 },
      { username: 'a', alias: 'A', rankingPosition: 1, score: 20, rankingDif: 0 },
      { username: 'c', alias: 'C', rankingPosition: 3, score: 5, rankingDif: 0 },
    ]
    getMock.mockResolvedValueOnce({
      data: unsorted,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await leaderboardService.getRankingList()

    expect(getMock).toHaveBeenCalledWith(LEADERBOARD_API_ROUTES.USERS)
    expect(result.map((p) => p.rankingPosition)).toEqual([1, 2, 3])
    expect(result[0]).toEqual(unsorted[1])
  })

  it('shuffles tied ranking positions instead of sorting by alias', async () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const unsorted = [
      { username: 'z', alias: 'Zeta', rankingPosition: 2, score: 10, rankingDif: 0 },
      { username: 'a', alias: 'Alpha', rankingPosition: 2, score: 10, rankingDif: 0 },
    ]
    getMock.mockResolvedValueOnce({
      data: unsorted,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await leaderboardService.getRankingList()

    expect(result.map((player) => player.alias)).toEqual(['Zeta', 'Alpha'])
    randomSpy.mockRestore()
  })

  it('returns list with username, alias, rankingPosition and score on success', async () => {
    const players = [
      {
        username: 'alejandro.alazraqui',
        alias: 'Alazraqui',
        rankingPosition: 1,
        score: 145,
        rankingDif: 2,
      },
    ]
    getMock.mockResolvedValueOnce({
      data: players,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await leaderboardService.getRankingList()

    expect(result).toEqual(players)
  })

  it('throws fixed message when API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(leaderboardService.getRankingList()).rejects.toThrow(
      LEADERBOARD_MESSAGES.LOAD_ERROR,
    )
  })

  it('throws fixed message on network or server errors', async () => {
    getMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(leaderboardService.getRankingList()).rejects.toThrow(
      LEADERBOARD_MESSAGES.LOAD_ERROR,
    )
  })
})
