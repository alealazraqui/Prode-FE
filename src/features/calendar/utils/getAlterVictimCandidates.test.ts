import { describe, expect, it } from 'vitest'

import { getAlterVictimCandidates } from './getAlterVictimCandidates'

const ALL_USERS = [
  'alejandro.alazraqui',
  'bruno.munoz',
  'marco.munoz',
  'sebastian.pasarin',
  'nicolas.sanchez',
]

describe('getAlterVictimCandidates', () => {
  it('excludes the current user and blocked victims', () => {
    const result = getAlterVictimCandidates(
      ALL_USERS,
      ['bruno.munoz', 'marco.munoz'],
      'alejandro.alazraqui',
    )

    expect(result).toEqual(['sebastian.pasarin', 'nicolas.sanchez'])
  })

  it('keeps the current pick visible when explicitly provided', () => {
    const result = getAlterVictimCandidates(
      ALL_USERS,
      ['bruno.munoz', 'marco.munoz'],
      'alejandro.alazraqui',
      'marco.munoz',
    )

    expect(result).toEqual(['marco.munoz', 'sebastian.pasarin', 'nicolas.sanchez'])
  })
})
