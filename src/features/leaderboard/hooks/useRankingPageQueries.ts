import { useCurrentUser } from '@/features/user/hooks/useCurrentUser'

import { useRankingList } from './useRankingList'

export function useRankingPageQueries() {
  const userQuery = useCurrentUser()
  const rankingQuery = useRankingList()

  const isError = userQuery.isError || rankingQuery.isError
  const isFetching = userQuery.isFetching || rankingQuery.isFetching

  const refetchFailed = () => {
    if (userQuery.isError) void userQuery.refetch()
    if (rankingQuery.isError) void rankingQuery.refetch()
  }

  const user = userQuery.isSuccess ? userQuery.data : undefined
  const players = rankingQuery.isSuccess ? rankingQuery.data : undefined

  const isContentReady = user != null && players != null

  return {
    user,
    players,
    isError,
    isFetching,
    refetchFailed,
    isContentReady,
    isUserReady: user != null,
    playerCount: players?.length ?? 0,
  }
}
