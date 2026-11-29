import type { InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TOKEN_STORAGE_KEY } from '@/features/auth/hooks/useAuth'

import { httpClient } from './httpClient'

describe('httpClient request interceptor', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('does not set Authorization when token is missing', async () => {
    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: {},
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }))

    httpClient.defaults.adapter = adapter

    await httpClient.get('/health')

    const requestConfig = adapter.mock.calls[0]?.[0] as InternalAxiosRequestConfig
    expect(requestConfig.headers.Authorization).toBeUndefined()
  })

  it('sets Authorization Bearer when token exists in localStorage', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-test-token')

    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
      data: {},
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }))

    httpClient.defaults.adapter = adapter

    await httpClient.get('/health')

    const requestConfig = adapter.mock.calls[0]?.[0] as InternalAxiosRequestConfig
    expect(requestConfig.headers.Authorization).toBe('Bearer jwt-test-token')
  })
})

describe('httpClient response interceptor', () => {
  const replaceMock = vi.fn()

  beforeEach(() => {
    localStorage.clear()
    replaceMock.mockReset()

    vi.stubGlobal('location', {
      ...window.location,
      pathname: '/calendar',
      replace: replaceMock,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('clears token and redirects to login on 403 when a token was stored', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-test-token')

    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) =>
      Promise.reject({
        response: { status: 403 },
        config,
      }),
    )

    httpClient.defaults.adapter = adapter

    await expect(httpClient.get('/users/me')).rejects.toMatchObject({
      response: { status: 403 },
    })

    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
    expect(replaceMock).toHaveBeenCalledWith('/login')
  })

  it('does not redirect on 403 when no token is stored', async () => {
    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) =>
      Promise.reject({
        response: { status: 403 },
        config,
      }),
    )

    httpClient.defaults.adapter = adapter

    await expect(httpClient.get('/users/me')).rejects.toMatchObject({
      response: { status: 403 },
    })

    expect(replaceMock).not.toHaveBeenCalled()
  })

  it('does not redirect on other error statuses', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-test-token')

    const adapter = vi.fn(async (config: InternalAxiosRequestConfig) =>
      Promise.reject({
        response: { status: 500 },
        config,
      }),
    )

    httpClient.defaults.adapter = adapter

    await expect(httpClient.get('/users/me')).rejects.toMatchObject({
      response: { status: 500 },
    })

    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-test-token')
    expect(replaceMock).not.toHaveBeenCalled()
  })
})
