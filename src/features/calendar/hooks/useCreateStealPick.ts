import { useMutation, useQueryClient } from '@tanstack/react-query'

import { PREDICTIONS_QUERY_KEY } from '@/features/predictions/hooks/usePredictions'
import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { calendarService, type CreateStealPickRequest } from '../services/calendarService'
import { EVENT_TYPE_QUERY_KEY } from './useEventType'

export function useCreateStealPick() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateStealPickRequest) => calendarService.createStealPick(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EVENT_TYPE_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: PREDICTIONS_QUERY_KEY })
      toast.success(CALENDAR_MESSAGES.STEAL_PICK_SUCCESS)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
