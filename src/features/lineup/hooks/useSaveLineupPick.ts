import { useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { LINEUP_MESSAGES } from '../constants/lineup.constants'
import { lineupService } from '../services/lineupService'
import type { SaveLineupPickRequest } from '../types/lineup.types'
import { LINEUP_PICKS_QUERY_KEY } from './useLineupPicks'

export function useSaveLineupPick() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveLineupPickRequest) => lineupService.saveLineupPick(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: LINEUP_PICKS_QUERY_KEY })
      toast.success(LINEUP_MESSAGES.SAVE_SUCCESS)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
