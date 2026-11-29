import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { PREDICTIONS_API_ROUTES, PREDICTIONS_MESSAGES } from '../constants/predictions.constants'
import type { GetPredictionsResponse, SavePredictionsRequest } from '../types/prediction.types'
import { predictionsService } from './predictionsService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)
const postMock = vi.mocked(httpClient.post)

const sampleResponse: GetPredictionsResponse = {
  myPredictions: [
    {
      username: 'alejandro.alazraqui',
      alias: 'Alazraqui',
      matchId: 'wc26-m001',
      homeGoals: 2,
      awayGoals: 0,
      updatedAt: '2026-06-01T12:00:00.000Z',
      pointsCommon: 3,
    },
  ],
  allPredictions: [
    {
      username: 'alejandro.alazraqui',
      alias: 'Alazraqui',
      matchId: 'wc26-m001',
      homeGoals: 2,
      awayGoals: 0,
      updatedAt: '2026-06-01T12:00:00.000Z',
      pointsCommon: 3,
    },
    {
      username: 'other.user',
      alias: 'Other',
      matchId: 'wc26-m001',
      homeGoals: 1,
      awayGoals: 1,
      updatedAt: '2026-06-01T13:00:00.000Z',
      pointsCommon: 1,
    },
  ],
  myStealPick: null,
  allStealPicks: [
    {
      calendarDate: '2026-06-08',
      stealerUsername: 'sebastian.pasarin',
      victimUsername: 'marco.munoz',
      matchId: 'wc26-m001',
      stolenPoints: 3,
    },
  ],
  activeStealMatchIds: [],
  myAlterPick: null,
  allAlterPicks: [],
}

describe('predictionsService.savePredictions', () => {
  const body: SavePredictionsRequest = [{ matchId: 'wc26-m001', homeGoals: 2, awayGoals: 1 }]

  beforeEach(() => {
    postMock.mockReset()
  })

  it('posts to /predictions with the given body on success', async () => {
    postMock.mockResolvedValueOnce({ data: null, status: 204 } as Awaited<ReturnType<typeof httpClient.post>>)

    await predictionsService.savePredictions(body)

    expect(postMock).toHaveBeenCalledWith(PREDICTIONS_API_ROUTES.PREDICTIONS, body)
  })

  it('posts knockout fields when present in the body', async () => {
    const knockoutBody: SavePredictionsRequest = [
      {
        matchId: 'wc26-k001',
        homeGoals: 1,
        awayGoals: 1,
        matchTime: 'Penales',
        penaltyWinner: 'home',
      },
    ]
    postMock.mockResolvedValueOnce({ data: null, status: 204 } as Awaited<ReturnType<typeof httpClient.post>>)

    await predictionsService.savePredictions(knockoutBody)

    expect(postMock).toHaveBeenCalledWith(PREDICTIONS_API_ROUTES.PREDICTIONS, knockoutBody)
  })

  it('throws fixed message when API responds with error', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(predictionsService.savePredictions(body)).rejects.toThrow(
      PREDICTIONS_MESSAGES.SAVE_ERROR,
    )
  })

  it('throws fixed message on network error', async () => {
    postMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(predictionsService.savePredictions(body)).rejects.toThrow(
      PREDICTIONS_MESSAGES.SAVE_ERROR,
    )
  })
})

describe('predictionsService.getPredictions', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /predictions and returns predictions and steal picks on success', async () => {
    getMock.mockResolvedValueOnce({
      data: sampleResponse,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await predictionsService.getPredictions()

    expect(getMock).toHaveBeenCalledWith(PREDICTIONS_API_ROUTES.PREDICTIONS)
    expect(result).toEqual(sampleResponse)
    expect(result.allStealPicks).toEqual(sampleResponse.allStealPicks)
  })

  it('throws fixed message when API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(predictionsService.getPredictions()).rejects.toThrow(
      PREDICTIONS_MESSAGES.LOAD_ERROR,
    )
  })

  it('throws fixed message on network or server errors', async () => {
    getMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(predictionsService.getPredictions()).rejects.toThrow(
      PREDICTIONS_MESSAGES.LOAD_ERROR,
    )
  })
})
