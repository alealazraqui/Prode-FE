import { useQuery } from '@tanstack/react-query'

import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { knockoutLineupService } from '../services/knockoutLineupService'

export const KNOCKOUT_LINEUP_PICKS_QUERY_KEY = ['knockoutLineupPicks'] as const

const KNOCKOUT_LINEUP_PICKS_STALE_TIME_MS = 1000 * 60 * 5

export function useKnockoutLineupPicks() {
  return useQuery({
    queryKey: KNOCKOUT_LINEUP_PICKS_QUERY_KEY,
    queryFn: () => knockoutLineupService.getKnockoutPlayerPicks(),
    staleTime: KNOCKOUT_LINEUP_PICKS_STALE_TIME_MS,
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
