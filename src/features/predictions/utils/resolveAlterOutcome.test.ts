import { describe, expect, it } from 'vitest'

import type { AlterPick } from '../types/prediction.types'
import { resolveAlterOutcome } from './resolveAlterOutcome'

const baseAlterPick: AlterPick = {
  calendarDate: '2026-06-08',
  altererUsername: 'sebastian.pasarin',
  victimUsername: 'marco.munoz',
  matchId: 'mock-match',
  predictionOriginal: { homeGoals: 3, awayGoals: 2 },
  predictionEffective: { homeGoals: 2, awayGoals: 2 },
}

describe('resolveAlterOutcome', () => {
  it('returns unchanged when the alteration does not affect points', () => {
    expect(
      resolveAlterOutcome(
        {
          ...baseAlterPick,
          predictionOriginal: { homeGoals: 3, awayGoals: 2 },
          predictionEffective: { homeGoals: 4, awayGoals: 2 },
          pointsCommon: 1,
        },
        { homeGoals: 5, awayGoals: 0 },
      ),
    ).toBe('unchanged')
  })

  it('returns destruction when the alteration reduces points', () => {
    expect(
      resolveAlterOutcome(
        {
          ...baseAlterPick,
          predictionOriginal: { homeGoals: 2, awayGoals: 1 },
          predictionEffective: { homeGoals: 3, awayGoals: 1 },
          pointsCommon: 1,
        },
        { homeGoals: 2, awayGoals: 1 },
      ),
    ).toBe('destruction')
  })

  it('returns punishment when the alteration increases points', () => {
    expect(
      resolveAlterOutcome(
        {
          ...baseAlterPick,
          predictionOriginal: { homeGoals: 0, awayGoals: 1 },
          predictionEffective: { homeGoals: 1, awayGoals: 1 },
          pointsCommon: 3,
        },
        { homeGoals: 1, awayGoals: 1 },
      ),
    ).toBe('punishment')
  })

  it('returns null when match result or alter details are missing', () => {
    expect(resolveAlterOutcome(baseAlterPick, undefined)).toBeNull()
    expect(
      resolveAlterOutcome(
        { ...baseAlterPick, predictionOriginal: undefined },
        { homeGoals: 5, awayGoals: 0 },
      ),
    ).toBeNull()
  })
})
