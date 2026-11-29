import type { Match } from '@/features/calendar/types/match.types'
import { httpClient } from '@/shared/api/httpClient'

import { KNOCKOUT_API_ROUTES, KNOCKOUT_MESSAGES } from '../constants/knockout.constants'
import type { KnockoutMatchesData } from '../types/knockout.types'
import { buildKnockoutData } from '../utils/knockoutUtils'

export const knockoutService = {
  async getMatches(): Promise<KnockoutMatchesData> {
    try {
      const response = await httpClient.get<Match[]>(KNOCKOUT_API_ROUTES.MATCHES)
      return buildKnockoutData(response.data)
    } catch {
      throw new Error(KNOCKOUT_MESSAGES.LOAD_ERROR)
    }
  },
}
