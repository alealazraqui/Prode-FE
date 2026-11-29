import { httpClient } from '@/shared/api/httpClient'

import { LINEUP_API_ROUTES, LINEUP_MESSAGES } from '../constants/lineup.constants'
import type { GetLineupPicksResponse, SaveLineupPickRequest } from '../types/lineup.types'

export const lineupService = {
  async getLineupPicks(): Promise<GetLineupPicksResponse> {
    try {
      const response = await httpClient.get<GetLineupPicksResponse>(LINEUP_API_ROUTES.LINEUP_PICKS)
      return response.data
    } catch {
      throw new Error(LINEUP_MESSAGES.LOAD_ERROR)
    }
  },

  async saveLineupPick(body: SaveLineupPickRequest): Promise<void> {
    try {
      await httpClient.post(LINEUP_API_ROUTES.LINEUP_PICKS, body)
    } catch {
      throw new Error(LINEUP_MESSAGES.SAVE_ERROR)
    }
  },
}
