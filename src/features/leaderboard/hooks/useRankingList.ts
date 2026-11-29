import { useQuery } from '@tanstack/react-query'

import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { leaderboardService } from '../services/leaderboardService'

export const RANKING_LIST_QUERY_KEY = ['rankingList'] as const

export function useRankingList() {
  return useQuery({
    queryKey: RANKING_LIST_QUERY_KEY,
    queryFn: () => leaderboardService.getRankingList(),
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
