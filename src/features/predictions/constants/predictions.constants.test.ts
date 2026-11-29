import { describe, expect, it } from 'vitest'

import {
  formatAlterDetailLine,
  formatAlterPublicLine,
  formatAlterUnchangedLine,
} from './predictions.constants'

describe('prediction alteration messages', () => {
  it('formats the public alteration warning', () => {
    expect(formatAlterPublicLine('Seba', 'Marco')).toBe(
      'Seba alteró el partido de Marco.',
    )
  })

  it('formats the unchanged alteration message when points stay the same', () => {
    expect(formatAlterUnchangedLine('Seba', 'Marco')).toBe(
      'Seba alteró el resultado de Marco, sin cambio de puntos.',
    )
  })

  it('formats the punishment message when the alteration helps the victim', () => {
    expect(formatAlterDetailLine('Seba', 'Marco', 'punishment')).toBe(
      'Seba alteró el partido y Marco sumó más puntos.',
    )
  })

  it('formats the destruction message when the alteration reduces points', () => {
    expect(formatAlterDetailLine('Seba', 'Marco', 'destruction')).toBe(
      'Seba alteró el partido y Marco sumó menos puntos.',
    )
  })
})
