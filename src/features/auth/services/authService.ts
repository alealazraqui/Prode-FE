import { httpClient } from '@/shared/api/httpClient'

import { AUTH_API_ROUTES, AUTH_MESSAGES } from '../constants/auth.constants'
import type { LoginCredentials, LoginResponse } from '../types/auth.types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await httpClient.post<LoginResponse>(AUTH_API_ROUTES.LOGIN, credentials)
      return response.data
    } catch {
      throw new Error(AUTH_MESSAGES.INVALID_CREDENTIALS)
    }
  },
}
