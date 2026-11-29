import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AlterDelta, AlterScoreSide, type AlterContext, type AlterPick } from '../types/alter.types'
import { MatchStatus, type Match } from '../types/match.types'
import { resolveAlterAction } from './resolveAlterAction'

const alterContext: AlterContext = {
  currentUserCanAlter: true,
  blockedUsernames: ['blocked.user'],
}

const allUsers = ['current.user', 'victim.user', 'blocked.user']

const editableMatch: Match = {
  matchId: 'wc26-m001',
  homeTeam: { name: 'Argentina', code: 'AR' },
  awayTeam: { name: 'Brasil', code: 'BR' },
  homeGoals: null,
  awayGoals: null,
  kickoffAt: '2026-06-20T20:00:00.000Z',
  status: MatchStatus.Scheduled,
  round: 1,
}

function resolve(overrides: Partial<Parameters<typeof resolveAlterAction>[0]> = {}) {
  return resolveAlterAction({
    match: editableMatch,
    alterContext,
    alterAllUsers: allUsers,
    calendarDate: '2026-06-20',
    todayDate: '2026-06-20',
    myAlterPick: null,
    currentUsername: 'current.user',
    ...overrides,
  })
}

describe('resolveAlterAction', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-20T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns an action for today when the user can alter and the match is editable', () => {
    expect(resolve()).toEqual({
      isAvailable: true,
      eligibleUsers: ['victim.user'],
      matchId: 'wc26-m001',
      calendarDate: '2026-06-20',
    })
  })

  it('does not expose the action when viewing a future day', () => {
    expect(resolve({ calendarDate: '2026-06-21' })).toBeUndefined()
  })

  it('does not expose the action for a started match without a confirmed pick', () => {
    expect(
      resolve({
        match: {
          ...editableMatch,
          kickoffAt: '2026-06-20T10:00:00.000Z',
        },
      }),
    ).toBeUndefined()
  })

  it('does not expose the action for a finished match without a confirmed pick', () => {
    expect(
      resolve({
        match: {
          ...editableMatch,
          status: MatchStatus.Finished,
        },
      }),
    ).toBeUndefined()
  })

  it('does not expose actions in other matches after the user confirmed a pick', () => {
    const myAlterPick: AlterPick = {
      calendarDate: '2026-06-20',
      matchId: 'wc26-m002',
      victimUsername: 'victim.user',
      side: AlterScoreSide.Home,
      delta: AlterDelta.Increment,
    }

    expect(resolve({ myAlterPick })).toBeUndefined()
  })

  it('returns the confirmed pick for the selected match as a blocked summary', () => {
    const myAlterPick: AlterPick = {
      calendarDate: '2026-06-20',
      matchId: 'wc26-m001',
      victimUsername: 'blocked.user',
      side: AlterScoreSide.Away,
      delta: AlterDelta.Decrement,
    }

    expect(resolve({ myAlterPick, alterContext })).toEqual({
      isAvailable: true,
      eligibleUsers: ['victim.user', 'blocked.user'],
      currentPick: myAlterPick,
      matchId: 'wc26-m001',
      calendarDate: '2026-06-20',
    })
  })

  it('does not expose the action when the backend context says the user cannot alter', () => {
    expect(
      resolve({
        alterContext: {
          currentUserCanAlter: false,
          blockedUsernames: [],
        },
      }),
    ).toBeUndefined()
  })
})
