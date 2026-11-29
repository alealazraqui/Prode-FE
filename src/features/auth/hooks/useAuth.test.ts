import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  clearStoredToken,
  getStoredToken,
  isAuthenticated,
} from './useAuth'

describe('useAuth session helpers', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('returns false when token is missing', () => {
    expect(getStoredToken()).toBeNull()
    expect(isAuthenticated()).toBe(false)
  })

  it('returns true when token exists in localStorage', () => {
    localStorage.setItem('token', 'jwt-test-token')

    expect(getStoredToken()).toBe('jwt-test-token')
    expect(isAuthenticated()).toBe(true)
  })

  it('clears token from localStorage', () => {
    localStorage.setItem('token', 'jwt-test-token')

    clearStoredToken()

    expect(getStoredToken()).toBeNull()
    expect(isAuthenticated()).toBe(false)
  })
})
