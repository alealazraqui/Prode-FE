import { describe, expect, it } from 'vitest'

import { FixedUser, isFixedUser } from '@/features/user/constants/fixedUsers'

import { getUserAvatar } from './getUserAvatar'

describe('isFixedUser', () => {
  it('returns true for a known fixed username', () => {
    expect(isFixedUser(FixedUser.AlejandroAlazraqui)).toBe(true)
  })

  it('returns false for an unknown username', () => {
    expect(isFixedUser('unknown.user')).toBe(false)
  })
})

describe('getUserAvatar', () => {
  it('returns River shield for a River fixed user', () => {
    const avatar = getUserAvatar(FixedUser.AlejandroAlazraqui, 'Ale')

    expect(avatar).toEqual({ type: 'shield', src: expect.any(String) })
    if (avatar.type === 'shield') {
      expect(avatar.src.length).toBeGreaterThan(0)
    }
  })

  it('returns Boca shield for a Boca fixed user', () => {
    const avatar = getUserAvatar(FixedUser.FrancoDicarlo, 'Franco')

    expect(avatar.type).toBe('shield')
  })

  it('returns Quilmes shield for thomas.colagiovanni', () => {
    const avatar = getUserAvatar(FixedUser.ThomasColagiovanni, 'Thomas')

    expect(avatar.type).toBe('shield')
  })

  it('returns Ferro shield for daniel.golluscio', () => {
    const avatar = getUserAvatar(FixedUser.DanielGolluscio, 'Daniel')

    expect(avatar.type).toBe('shield')
  })

  it('returns distinct shield src per club', () => {
    const river = getUserAvatar(FixedUser.AlejandroAlazraqui, 'Ale')
    const boca = getUserAvatar(FixedUser.FrancoDicarlo, 'Franco')
    const quilmes = getUserAvatar(FixedUser.ThomasColagiovanni, 'Thomas')
    const ferro = getUserAvatar(FixedUser.DanielGolluscio, 'Daniel')

    expect(river.type).toBe('shield')
    expect(boca.type).toBe('shield')
    expect(quilmes.type).toBe('shield')
    expect(ferro.type).toBe('shield')

    if (
      river.type === 'shield' &&
      boca.type === 'shield' &&
      quilmes.type === 'shield' &&
      ferro.type === 'shield'
    ) {
      const srcs = [river.src, boca.src, quilmes.src, ferro.src]
      expect(new Set(srcs).size).toBe(4)
    }
  })

  it('returns initial fallback for unknown username using alias first letter', () => {
    expect(getUserAvatar('unknown.user', 'Pedro')).toEqual({
      type: 'initial',
      letter: 'P',
    })
  })

  it('falls back to username initial when alias is empty', () => {
    expect(getUserAvatar('unknown.user', '')).toEqual({
      type: 'initial',
      letter: 'U',
    })
  })
})
