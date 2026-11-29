import { describe, expect, it } from 'vitest'

import { formatLineupPoints } from './formatLineupPoints'

describe('formatLineupPoints', () => {
  it('devuelve guion largo cuando points es null', () => {
    expect(formatLineupPoints(null)).toBe('—')
  })

  it('devuelve el puntaje como string cuando points tiene valor', () => {
    expect(formatLineupPoints(5)).toBe('5')
    expect(formatLineupPoints(0)).toBe('0')
  })
})
