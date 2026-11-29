import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { USER_API_ROUTES, USER_MESSAGES } from '../constants/user.constants'
import { buildUpdatePayload, userService } from './userService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)
const patchMock = vi.mocked(httpClient.patch)

describe('buildUpdatePayload', () => {
  it('includes alias when non-empty after trim', () => {
    expect(buildUpdatePayload({ alias: '  Nuevo  ' })).toEqual({ alias: 'Nuevo' })
  })

  it('omits password when empty or whitespace only', () => {
    expect(buildUpdatePayload({ alias: 'Ale', password: '' })).toEqual({ alias: 'Ale' })
    expect(buildUpdatePayload({ alias: 'Ale', password: '   ' })).toEqual({ alias: 'Ale' })
  })

  it('includes both alias and password when both are non-empty', () => {
    expect(buildUpdatePayload({ alias: 'X', password: 'Y' })).toEqual({
      alias: 'X',
      password: 'Y',
    })
  })

  it('omits alias when empty or whitespace only', () => {
    expect(buildUpdatePayload({ alias: '   ', password: 'nueva' })).toEqual({ password: 'nueva' })
    expect(buildUpdatePayload({ alias: '', password: '' })).toEqual({})
  })
})

describe('userService.getCurrentUser', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /users/me and returns username, alias, score and rankingPosition on success', async () => {
    const currentUser = {
      username: 'alejandro',
      alias: 'Ale',
      score: 42,
      rankingPosition: 3,
    }
    getMock.mockResolvedValueOnce({
      data: currentUser,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await userService.getCurrentUser()

    expect(getMock).toHaveBeenCalledWith(USER_API_ROUTES.ME)
    expect(result).toEqual(currentUser)
  })

  it('throws fixed message when API responds with not found', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 404 } })

    await expect(userService.getCurrentUser()).rejects.toThrow(USER_MESSAGES.LOAD_ERROR)
  })

  it('throws fixed message on network or server errors', async () => {
    getMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(userService.getCurrentUser()).rejects.toThrow(USER_MESSAGES.LOAD_ERROR)
  })
})

describe('userService.updateCurrentUser', () => {
  beforeEach(() => {
    patchMock.mockReset()
  })

  it('patches /users/me with alias only and returns updated user', async () => {
    const updatedUser = {
      username: 'alejandro',
      alias: 'Nuevo',
      score: 42,
      rankingPosition: 3,
    }
    patchMock.mockResolvedValueOnce({
      data: updatedUser,
    } as Awaited<ReturnType<typeof httpClient.patch>>)

    const result = await userService.updateCurrentUser({ alias: 'Nuevo' })

    expect(patchMock).toHaveBeenCalledWith(USER_API_ROUTES.ME, { alias: 'Nuevo' })
    expect(result).toEqual(updatedUser)
  })

  it('patches /users/me with password only and returns updated user', async () => {
    const updatedUser = {
      username: 'alejandro',
      alias: 'Ale',
      score: 42,
      rankingPosition: 3,
    }
    patchMock.mockResolvedValueOnce({
      data: updatedUser,
    } as Awaited<ReturnType<typeof httpClient.patch>>)

    const result = await userService.updateCurrentUser({ password: 'nueva' })

    expect(patchMock).toHaveBeenCalledWith(USER_API_ROUTES.ME, { password: 'nueva' })
    expect(result).toEqual(updatedUser)
  })

  it('patches /users/me with alias and password together', async () => {
    const updatedUser = {
      username: 'alejandro',
      alias: 'Nuevo',
      score: 42,
      rankingPosition: 3,
    }
    patchMock.mockResolvedValueOnce({
      data: updatedUser,
    } as Awaited<ReturnType<typeof httpClient.patch>>)

    const result = await userService.updateCurrentUser({ alias: 'Nuevo', password: 'nueva' })

    expect(patchMock).toHaveBeenCalledWith(USER_API_ROUTES.ME, {
      alias: 'Nuevo',
      password: 'nueva',
    })
    expect(result).toEqual(updatedUser)
  })

  it('throws fixed message when API responds with error', async () => {
    patchMock.mockRejectedValueOnce({ response: { status: 400 } })

    await expect(userService.updateCurrentUser({ alias: 'X' })).rejects.toThrow(
      USER_MESSAGES.UPDATE_ERROR,
    )
  })

  it('throws fixed message on network or server errors', async () => {
    patchMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(userService.updateCurrentUser({ alias: 'X' })).rejects.toThrow(
      USER_MESSAGES.UPDATE_ERROR,
    )
  })
})
