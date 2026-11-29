import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { clearStoredToken } from './useAuth'

export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  function logout() {
    clearStoredToken()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return { logout }
}
