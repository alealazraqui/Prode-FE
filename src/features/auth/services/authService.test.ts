import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { AUTH_API_ROUTES, AUTH_MESSAGES } from '../constants/auth.constants'
import { authService } from './authService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    post: vi.fn(),
  },
}))

const postMock = vi.mocked(httpClient.post)

describe('authService.login', () => {
  beforeEach(() => {
    postMock.mockReset()
  })

  it('posts credentials to /auth/login and returns token on success', async () => {
    const credentials = { username: 'seed-user', password: 'secret' }
    postMock.mockResolvedValueOnce({
      data: { token: 'jwt-real-token' },
    } as Awaited<ReturnType<typeof httpClient.post>>)

    const result = await authService.login(credentials)

    expect(postMock).toHaveBeenCalledWith(AUTH_API_ROUTES.LOGIN, credentials)
    expect(result).toEqual({ token: 'jwt-real-token' })
  })

  it('throws fixed message when API responds with unauthorized', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 401 } })

    await expect(
      authService.login({ username: 'bad', password: 'bad' }),
    ).rejects.toThrow(AUTH_MESSAGES.INVALID_CREDENTIALS)
  })

  it('throws fixed message on network or server errors', async () => {
    postMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(
      authService.login({ username: 'u', password: 'p' }),
    ).rejects.toThrow(AUTH_MESSAGES.INVALID_CREDENTIALS)
  })
})
