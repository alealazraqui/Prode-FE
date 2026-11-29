import { useMutation, useQueryClient } from '@tanstack/react-query'

import { PREDICTIONS_QUERY_KEY } from '@/features/predictions/hooks/usePredictions'
import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { calendarService } from '../services/calendarService'
import { EVENT_TYPE_QUERY_KEY } from './useEventType'

export function useDeleteStealPick() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => calendarService.deleteStealPick(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_TYPE_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: PREDICTIONS_QUERY_KEY })
      toast.success(CALENDAR_MESSAGES.STEAL_PICK_DELETE_SUCCESS)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
