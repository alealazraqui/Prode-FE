import { describe, expect, it } from 'vitest'

import { getStealVictimCandidates } from './getStealVictimCandidates'

const ALL_USERS = [
  'alejandro.alazraqui',
  'bruno.munoz',
  'marco.munoz',
  'sebastian.pasarin',
  'nicolas.sanchez',
]

describe('getStealVictimCandidates', () => {
  it('excludes the current user and blocked victims', () => {
    const result = getStealVictimCandidates(
      ALL_USERS,
      ['bruno.munoz', 'marco.munoz'],
      'alejandro.alazraqui',
    )

    expect(result).toEqual(['sebastian.pasarin', 'nicolas.sanchez'])
  })

  it('keeps the current pick visible when editing even if blocked', () => {
    const result = getStealVictimCandidates(
      ALL_USERS,
      ['bruno.munoz', 'marco.munoz'],
      'alejandro.alazraqui',
      'marco.munoz',
    )

    expect(result).toEqual(['marco.munoz', 'sebastian.pasarin', 'nicolas.sanchez'])
  })
})
