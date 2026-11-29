import { useQuery } from '@tanstack/react-query'

import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { predictionsService } from '../services/predictionsService'

export const PREDICTIONS_QUERY_KEY = ['predictions'] as const

const PREDICTIONS_STALE_TIME_MS = 1000 * 60 * 5

export function usePredictions() {
  return useQuery({
    queryKey: PREDICTIONS_QUERY_KEY,
    queryFn: () => predictionsService.getPredictions(),
    staleTime: PREDICTIONS_STALE_TIME_MS,
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
