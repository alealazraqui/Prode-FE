import { useQuery } from '@tanstack/react-query'

import { calendarService } from '../services/calendarService'

export const EVENT_TYPE_QUERY_KEY = ['eventType'] as const

const EVENT_TYPE_STALE_TIME_MS = 1000 * 60

export function useEventType() {
  return useQuery({
    queryKey: EVENT_TYPE_QUERY_KEY,
    queryFn: () => calendarService.getEventType(),
    staleTime: EVENT_TYPE_STALE_TIME_MS,
  })
}
