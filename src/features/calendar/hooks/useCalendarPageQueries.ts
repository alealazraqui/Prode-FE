import { useLineupPicks } from '@/features/lineup/hooks/useLineupPicks'
import { usePredictions } from '@/features/predictions/hooks/usePredictions'
import { useCurrentUser } from '@/features/user/hooks/useCurrentUser'

import { useMatches } from './useMatches'
import { useEventType } from './useEventType'

export function useCalendarPageQueries() {
  const userQuery = useCurrentUser()
  const matchesQuery = useMatches()
  const predictionsQuery = usePredictions()
  const eventTypeQuery = useEventType()
  const lineupPicksQuery = useLineupPicks()

  const isError =
    userQuery.isError ||
    matchesQuery.isError ||
    predictionsQuery.isError ||
    eventTypeQuery.isError ||
    lineupPicksQuery.isError
  const isFetching =
    userQuery.isFetching ||
    matchesQuery.isFetching ||
    predictionsQuery.isFetching ||
    eventTypeQuery.isFetching ||
    lineupPicksQuery.isFetching

  const refetchFailed = () => {
    if (userQuery.isError) void userQuery.refetch()
    if (matchesQuery.isError) void matchesQuery.refetch()
    if (predictionsQuery.isError) void predictionsQuery.refetch()
    if (eventTypeQuery.isError) void eventTypeQuery.refetch()
    if (lineupPicksQuery.isError) void lineupPicksQuery.refetch()
  }

  const user = userQuery.isSuccess ? userQuery.data : undefined
  const calendarData = matchesQuery.isSuccess ? matchesQuery.data : undefined
  const predictionsData = predictionsQuery.isSuccess ? predictionsQuery.data : undefined
  const dayEvent = eventTypeQuery.isSuccess ? eventTypeQuery.data : undefined
  const lineupPicks = lineupPicksQuery.isSuccess ? lineupPicksQuery.data : undefined

  const isContentReady =
    user != null &&
    calendarData != null &&
    predictionsData != null &&
    dayEvent != null &&
    lineupPicks != null

  return {
    user,
    calendarData,
    predictionsData,
    dayEvent,
    lineupPicks,
    isError,
    isFetching,
    refetchFailed,
    isContentReady,
    isUserReady: user != null,
  }
}
