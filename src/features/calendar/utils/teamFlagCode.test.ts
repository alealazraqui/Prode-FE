import { describe, expect, it } from 'vitest'

import { resolveTeamFlagCode } from './teamFlagCode'

describe('resolveTeamFlagCode', () => {
  it('maps FIFA 3-letter codes from GET /matches to flagcdn slugs', () => {
    expect(resolveTeamFlagCode('MEX')).toBe('mx')
    expect(resolveTeamFlagCode('ARG')).toBe('ar')
    expect(resolveTeamFlagCode('RSA')).toBe('za')
    expect(resolveTeamFlagCode('KOR')).toBe('kr')
    expect(resolveTeamFlagCode('GER')).toBe('de')
    expect(resolveTeamFlagCode('ENG')).toBe('gb-eng')
    expect(resolveTeamFlagCode('SCO')).toBe('gb-sct')
    expect(resolveTeamFlagCode('CUW')).toBe('cw')
  })

  it('passes through ISO alpha-2 codes (mock legacy)', () => {
    expect(resolveTeamFlagCode('mx')).toBe('mx')
    expect(resolveTeamFlagCode('AR')).toBe('ar')
  })

  it('returns null for unknown or empty codes', () => {
    expect(resolveTeamFlagCode(null)).toBeNull()
    expect(resolveTeamFlagCode('')).toBeNull()
    expect(resolveTeamFlagCode('XYZ')).toBeNull()
  })
})
