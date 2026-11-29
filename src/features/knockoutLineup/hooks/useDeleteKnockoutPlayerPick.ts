import { useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/shared/lib/toast'

import { KNOCKOUT_LINEUP_MESSAGES } from '../constants/knockoutLineup.constants'
import { knockoutLineupService } from '../services/knockoutLineupService'
import { KNOCKOUT_LINEUP_PICKS_QUERY_KEY } from './useKnockoutLineupPicks'

export function useDeleteKnockoutPlayerPick() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (pickId: string) => knockoutLineupService.deleteKnockoutPlayerPick(pickId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KNOCKOUT_LINEUP_PICKS_QUERY_KEY })
    },
    onError: (error: Error) => {
      toast.error(error.message || KNOCKOUT_LINEUP_MESSAGES.DELETE_ERROR)
    },
  })
}
