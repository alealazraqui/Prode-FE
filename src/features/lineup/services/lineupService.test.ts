import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { LINEUP_API_ROUTES, LINEUP_MESSAGES } from '../constants/lineup.constants'
import type { GetLineupPicksResponse } from '../types/lineup.types'
import { lineupService } from './lineupService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)
const postMock = vi.mocked(httpClient.post)

const sampleResponse: GetLineupPicksResponse = {
  allPastPicks: [
    {
      eventDay: '2026-06-08',
      username: 'alejandro.alazraqui',
      alias: 'Ale',
      defensor: 'Van Dijk',
      mediocampista: 'Modric',
      delantero: 'Haaland',
      points: 5,
    },
  ],
  myFuturePicks: [
    {
      eventDay: '2026-06-10',
      username: 'alejandro.alazraqui',
      alias: 'Ale',
      defensor: 'Dias',
      mediocampista: 'Bellingham',
      delantero: 'Mbappe',
      points: null,
    },
  ],
}

describe('lineupService.getLineupPicks', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /lineup-picks and returns past and future picks on success', async () => {
    getMock.mockResolvedValueOnce({
      data: sampleResponse,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await lineupService.getLineupPicks()

    expect(getMock).toHaveBeenCalledWith(LINEUP_API_ROUTES.LINEUP_PICKS)
    expect(result).toEqual(sampleResponse)
  })

  it('throws fixed message when API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(lineupService.getLineupPicks()).rejects.toThrow(LINEUP_MESSAGES.LOAD_ERROR)
  })

  it('throws fixed message on network error', async () => {
    getMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(lineupService.getLineupPicks()).rejects.toThrow(LINEUP_MESSAGES.LOAD_ERROR)
  })
})

const saveBody = {
  eventDay: '2026-06-16',
  defensor: 'Van Dijk',
  mediocampista: 'Modric',
  delantero: 'Haaland',
}

describe('lineupService.saveLineupPick', () => {
  beforeEach(() => {
    postMock.mockReset()
  })

  it('posts /lineup-picks with the request body on success', async () => {
    postMock.mockResolvedValueOnce({} as Awaited<ReturnType<typeof httpClient.post>>)

    await lineupService.saveLineupPick(saveBody)

    expect(postMock).toHaveBeenCalledWith(LINEUP_API_ROUTES.LINEUP_PICKS, saveBody)
  })

  it('throws fixed message when API responds with error', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(lineupService.saveLineupPick(saveBody)).rejects.toThrow(LINEUP_MESSAGES.SAVE_ERROR)
  })

  it('throws fixed message on network error', async () => {
    postMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(lineupService.saveLineupPick(saveBody)).rejects.toThrow(LINEUP_MESSAGES.SAVE_ERROR)
  })
})
