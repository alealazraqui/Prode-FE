import { httpClient } from '@/shared/api/httpClient'

import { PREDICTIONS_API_ROUTES, PREDICTIONS_MESSAGES } from '../constants/predictions.constants'
import type { GetPredictionsResponse, SavePredictionsRequest } from '../types/prediction.types'

export const predictionsService = {
  async getPredictions(): Promise<GetPredictionsResponse> {
    try {
      const response = await httpClient.get<GetPredictionsResponse>(PREDICTIONS_API_ROUTES.PREDICTIONS)
      return response.data
    } catch {
      throw new Error(PREDICTIONS_MESSAGES.LOAD_ERROR)
    }
  },

  async savePredictions(body: SavePredictionsRequest): Promise<void> {
    try {
      await httpClient.post(PREDICTIONS_API_ROUTES.PREDICTIONS, body)
    } catch {
      throw new Error(PREDICTIONS_MESSAGES.SAVE_ERROR)
    }
  },
}
