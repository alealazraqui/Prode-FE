import { useQuery } from '@tanstack/react-query'

import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { calendarService } from '../services/calendarService'

export const MATCHES_QUERY_KEY = ['calendarMatches'] as const

const MATCHES_STALE_TIME_MS = 1000 * 60 * 10

export function useMatches() {
  return useQuery({
    queryKey: MATCHES_QUERY_KEY,
    queryFn: () => calendarService.getMatches(),
    staleTime: MATCHES_STALE_TIME_MS,
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
