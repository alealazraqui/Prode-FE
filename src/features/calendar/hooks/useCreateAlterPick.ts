import { useMutation, useQueryClient } from '@tanstack/react-query'

import { PREDICTIONS_QUERY_KEY } from '@/features/predictions/hooks/usePredictions'
import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { calendarService } from '../services/calendarService'
import type { CreateAlterPickRequest } from '../types/alter.types'
import { EVENT_TYPE_QUERY_KEY } from './useEventType'

export function useCreateAlterPick() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateAlterPickRequest) => calendarService.createAlterPick(body),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: EVENT_TYPE_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: PREDICTIONS_QUERY_KEY }),
      ])
      toast.success(CALENDAR_MESSAGES.ALTER_PICK_SUCCESS)
    },
    onError: async (error: Error) => {
      await queryClient.invalidateQueries({ queryKey: EVENT_TYPE_QUERY_KEY })
      toast.error(error.message)
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
