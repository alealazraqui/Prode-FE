import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { authService } from '../services/authService'
import type { LoginCredentials } from '../types/auth.types'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { setStoredToken } from './useAuth'

export function useLogin() {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
    onSuccess: ({ token }) => {
      setStoredToken(token)
      navigate('/', { replace: true })
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
