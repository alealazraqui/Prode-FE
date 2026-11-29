import { describe, expect, it } from 'vitest'

import { formatRankingDif } from './formatRankingDif'

describe('formatRankingDif', () => {
  it('formats positive deltas with a plus sign', () => {
    expect(formatRankingDif(3)).toBe('+3')
  })

  it('formats negative deltas with a minus sign', () => {
    expect(formatRankingDif(-2)).toBe('-2')
  })

  it('formats zero as a dash', () => {
    expect(formatRankingDif(0)).toBe('-')
  })
})
