import { useQuery } from '@tanstack/react-query'

import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { lineupService } from '../services/lineupService'

export const LINEUP_PICKS_QUERY_KEY = ['lineup-picks'] as const

const LINEUP_PICKS_STALE_TIME_MS = 1000 * 60 * 5

export function useLineupPicks() {
  return useQuery({
    queryKey: LINEUP_PICKS_QUERY_KEY,
    queryFn: () => lineupService.getLineupPicks(),
    staleTime: LINEUP_PICKS_STALE_TIME_MS,
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
