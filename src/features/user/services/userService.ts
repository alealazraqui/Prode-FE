import { httpClient } from '@/shared/api/httpClient'

import { USER_API_ROUTES, USER_MESSAGES } from '../constants/user.constants'
import type { CurrentUser, UpdateCurrentUserPayload } from '../types/user.types'

export function buildUpdatePayload(input: {
  alias?: string
  password?: string
}): UpdateCurrentUserPayload {
  const payload: UpdateCurrentUserPayload = {}
  const alias = input.alias?.trim()
  const password = input.password?.trim()

  if (alias) {
    payload.alias = alias
  }

  if (password) {
    payload.password = password
  }

  return payload
}

export const userService = {
  async getCurrentUser(): Promise<CurrentUser> {
    try {
      const response = await httpClient.get<CurrentUser>(USER_API_ROUTES.ME)
      return response.data
    } catch {
      throw new Error(USER_MESSAGES.LOAD_ERROR)
    }
  },

  async updateCurrentUser(payload: UpdateCurrentUserPayload): Promise<CurrentUser> {
    try {
      const response = await httpClient.patch<CurrentUser>(USER_API_ROUTES.ME, payload)
      return response.data
    } catch {
      throw new Error(USER_MESSAGES.UPDATE_ERROR)
    }
  },
}
