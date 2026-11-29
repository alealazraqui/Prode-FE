import { httpClient } from '@/shared/api/httpClient'

import { KNOCKOUT_LINEUP_API_ROUTES, KNOCKOUT_LINEUP_MESSAGES } from '../constants/knockoutLineup.constants'
import type {
  GetKnockoutPlayerPicksResponse,
  SaveKnockoutPlayerPickRequest,
  UpdateKnockoutPlayerPickRequest,
} from '../types/knockoutLineup.types'

export const knockoutLineupService = {
  async getKnockoutPlayerPicks(): Promise<GetKnockoutPlayerPicksResponse> {
    try {
      const response = await httpClient.get<GetKnockoutPlayerPicksResponse>(
        KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICKS,
      )
      return response.data
    } catch {
      throw new Error(KNOCKOUT_LINEUP_MESSAGES.LOAD_ERROR)
    }
  },

  async saveKnockoutPlayerPick(body: SaveKnockoutPlayerPickRequest): Promise<void> {
    try {
      await httpClient.post(KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICKS, body)
    } catch {
      throw new Error(KNOCKOUT_LINEUP_MESSAGES.SAVE_ERROR)
    }
  },

  async updateKnockoutPlayerPick(
    pickId: string,
    body: UpdateKnockoutPlayerPickRequest,
  ): Promise<void> {
    try {
      await httpClient.put(KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICK_BY_ID(pickId), body)
    } catch {
      throw new Error(KNOCKOUT_LINEUP_MESSAGES.UPDATE_ERROR)
    }
  },

  async deleteKnockoutPlayerPick(pickId: string): Promise<void> {
    try {
      await httpClient.delete(KNOCKOUT_LINEUP_API_ROUTES.KNOCKOUT_PLAYER_PICK_BY_ID(pickId))
    } catch {
      throw new Error(KNOCKOUT_LINEUP_MESSAGES.DELETE_ERROR)
    }
  },
}
