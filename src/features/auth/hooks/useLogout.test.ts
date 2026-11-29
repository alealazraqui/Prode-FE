import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mockNavigate = vi.fn()
const mockQueryClientClear = vi.fn()

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ clear: mockQueryClientClear }),
}))

import { getStoredToken } from './useAuth'
import { useLogout } from './useLogout'

describe('useLogout', () => {
  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
    mockQueryClientClear.mockClear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('clears token from localStorage on logout', () => {
    localStorage.setItem('token', 'jwt-test-token')

    const { result } = renderHook(() => useLogout())
    result.current.logout()

    expect(getStoredToken()).toBeNull()
  })

  it('navigates to /login with replace on logout', () => {
    localStorage.setItem('token', 'jwt-test-token')

    const { result } = renderHook(() => useLogout())
    result.current.logout()

    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('clears react query cache on logout', () => {
    const { result } = renderHook(() => useLogout())
    result.current.logout()

    expect(mockQueryClientClear).toHaveBeenCalled()
  })
})
