import { httpClient } from '@/shared/api/httpClient'

import { LEADERBOARD_API_ROUTES, LEADERBOARD_MESSAGES } from '../constants/leaderboard.constants'
import type { RankingPlayer } from '../types/leaderboard.types'
import { sortRankingPlayers } from '../utils/sortRankingPlayers'

export const leaderboardService = {
  async getRankingList(): Promise<RankingPlayer[]> {
    try {
      const response = await httpClient.get<RankingPlayer[]>(LEADERBOARD_API_ROUTES.USERS)
      return sortRankingPlayers(response.data)
    } catch {
      throw new Error(LEADERBOARD_MESSAGES.LOAD_ERROR)
    }
  },
}
