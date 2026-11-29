import { useQuery } from '@tanstack/react-query'

import { knockoutService } from '../services/knockoutService'

export const KNOCKOUT_MATCHES_QUERY_KEY = ['knockoutMatches'] as const

const KNOCKOUT_MATCHES_STALE_TIME_MS = 1000 * 60 * 10

export function useKnockoutMatches() {
  return useQuery({
    queryKey: KNOCKOUT_MATCHES_QUERY_KEY,
    queryFn: () => knockoutService.getMatches(),
    staleTime: KNOCKOUT_MATCHES_STALE_TIME_MS,
  })
}
