import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useLogout } from '@/features/auth/hooks/useLogout'
import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { USER_MESSAGES } from '../constants/user.constants'
import { buildUpdatePayload, userService } from '../services/userService'

import { CURRENT_USER_QUERY_KEY } from './useCurrentUser'

type UpdateCurrentUserInput = {
  alias?: string
  password?: string
}

export function useUpdateCurrentUser() {
  const queryClient = useQueryClient()
  const { logout } = useLogout()

  return useMutation({
    mutationFn: (input: UpdateCurrentUserInput) => {
      const payload = buildUpdatePayload(input)
      return userService.updateCurrentUser(payload)
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY })
      toast.success(USER_MESSAGES.UPDATE_SUCCESS)

      if (variables.password?.trim()) {
        logout()
      }
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
