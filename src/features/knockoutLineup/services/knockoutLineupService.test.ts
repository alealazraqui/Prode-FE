import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { KNOCKOUT_LINEUP_API_ROUTES, KNOCKOUT_LINEUP_MESSAGES } from '../constants/knockoutLineup.constants'
import { KnockoutPosition, type GetKnockoutPlayerPicksResponse } from '../types/knockoutLineup.types'
import { knockoutLineupService } from './knockoutLineupService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)
const postMock = vi.mocked(httpClient.post)
const putMock = vi.mocked(httpClient.put)

const sampleResponse: GetKnockoutPlayerPicksResponse = {
  myPicks: [
    {
      pickId: 'pick-1',
      username: 'user1',
      alias: 'User 1',
      round: 2,
      position: KnockoutPosition.Delantero,
      matchId: 'm1',
      kickoffAt: '2030-06-01T18:00:00.000Z',
      playerName: 'Messi',
      points: null,
    },
  ],
  allStartedPicks: [],
}

describe('knockoutLineupService.getKnockoutPlayerPicks', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /knockout-player-picks and returns picks on success', async () => {
    getMock.mockResolvedValueOnce({
      data: sampleResponse,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await knockoutLineupService.getKnockoutPlayerPicks()

    expect(getMock).toHaveBeenCalledWith(KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICKS)
    expect(result).toEqual(sampleResponse)
  })

  it('throws fixed message when API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(knockoutLineupService.getKnockoutPlayerPicks()).rejects.toThrow(
      KNOCKOUT_LINEUP_MESSAGES.LOAD_ERROR,
    )
  })
})

const saveBody = {
  round: 2,
  position: KnockoutPosition.Delantero,
  matchId: 'm1',
  playerName: 'Messi',
}

describe('knockoutLineupService.saveKnockoutPlayerPick', () => {
  beforeEach(() => {
    postMock.mockReset()
  })

  it('posts /knockout-player-picks with the request body on success', async () => {
    postMock.mockResolvedValueOnce({} as Awaited<ReturnType<typeof httpClient.post>>)

    await knockoutLineupService.saveKnockoutPlayerPick(saveBody)

    expect(postMock).toHaveBeenCalledWith(KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICKS, saveBody)
  })

  it('throws fixed message when API responds with error', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(knockoutLineupService.saveKnockoutPlayerPick(saveBody)).rejects.toThrow(
      KNOCKOUT_LINEUP_MESSAGES.SAVE_ERROR,
    )
  })
})

const updateBody = {
  position: KnockoutPosition.Mediocampista,
  matchId: 'm2',
  playerName: 'De Paul',
}

describe('knockoutLineupService.updateKnockoutPlayerPick', () => {
  beforeEach(() => {
    putMock.mockReset()
  })

  it('puts /knockout-player-picks/:pickId with the request body on success', async () => {
    putMock.mockResolvedValueOnce({} as Awaited<ReturnType<typeof httpClient.put>>)

    await knockoutLineupService.updateKnockoutPlayerPick('pick-1', updateBody)

    expect(putMock).toHaveBeenCalledWith(
      KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICK_BY_ID('pick-1'),
      updateBody,
    )
  })

  it('throws fixed message when API responds with error', async () => {
    putMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(knockoutLineupService.updateKnockoutPlayerPick('pick-1', updateBody)).rejects.toThrow(
      KNOCKOUT_LINEUP_MESSAGES.UPDATE_ERROR,
    )
  })
})
