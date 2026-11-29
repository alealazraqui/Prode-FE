import { useQuery } from '@tanstack/react-query'

import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { userService } from '../services/userService'

export const CURRENT_USER_QUERY_KEY = ['currentUser'] as const

export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: () => userService.getCurrentUser(),
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
