import { useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { KNOCKOUT_LINEUP_MESSAGES } from '../constants/knockoutLineup.constants'
import { knockoutLineupService } from '../services/knockoutLineupService'
import type { UpdateKnockoutPlayerPickRequest } from '../types/knockoutLineup.types'
import { KNOCKOUT_LINEUP_PICKS_QUERY_KEY } from './useKnockoutLineupPicks'

type UpdateKnockoutPlayerPickVariables = {
  pickId: string
  body: UpdateKnockoutPlayerPickRequest
}

export function useUpdateKnockoutPlayerPick() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ pickId, body }: UpdateKnockoutPlayerPickVariables) =>
      knockoutLineupService.updateKnockoutPlayerPick(pickId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KNOCKOUT_LINEUP_PICKS_QUERY_KEY })
    },
    onError: (error: Error) => {
      toast.error(error.message || KNOCKOUT_LINEUP_MESSAGES.UPDATE_ERROR)
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
