import { describe, expect, it } from 'vitest'

import type { Match } from '@/features/calendar/types/match.types'
import { MatchStatus } from '@/features/calendar/types/match.types'

import { KnockoutPosition, type KnockoutPlayerPick } from '../types/knockoutLineup.types'
import {
  buildKnockoutLineupInitialRows,
  buildKnockoutLineupSaveActions,
  formatKnockoutLineupPickLine,
  getKnockoutLineupRowCount,
  groupKnockoutLineupRowsByPosition,
  isKnockoutLineupRowComplete,
  isKnockoutLineupRowLocked,
  resolveKnockoutLineupPicksForMatch,
  sumKnockoutLineupPickPoints,
} from './knockoutLineupUtils'

const baseMatch = (overrides: Partial<Match> = {}): Match => ({
  matchId: 'm1',
  homeTeam: { name: 'Argentina', code: 'AR' },
  awayTeam: { name: 'Brasil', code: 'BR' },
  homeGoals: null,
  awayGoals: null,
  kickoffAt: '2030-06-01T18:00:00.000Z',
  status: MatchStatus.Scheduled,
  round: 2,
  ...overrides,
})

const basePick = (overrides: Partial<KnockoutPlayerPick> = {}): KnockoutPlayerPick => ({
  pickId: 'pick-1',
  username: 'user',
  alias: 'User',
  round: 2,
  position: KnockoutPosition.Delantero,
  matchId: 'm1',
  kickoffAt: '2030-06-01T18:00:00.000Z',
  playerName: 'Messi',
  points: null,
  ...overrides,
})

describe('groupKnockoutLineupRowsByPosition', () => {
  it('groups round of 32 rows into three position sections', () => {
    const rows = buildKnockoutLineupInitialRows(2, [], [baseMatch()])
    const sections = groupKnockoutLineupRowsByPosition(rows)

    expect(sections).toHaveLength(3)
    expect(sections[0].position).toBe(KnockoutPosition.Delantero)
    expect(sections[0].rows).toHaveLength(3)
    expect(sections[1].position).toBe(KnockoutPosition.Mediocampista)
    expect(sections[1].rows).toHaveLength(3)
    expect(sections[2].position).toBe(KnockoutPosition.Defensor)
    expect(sections[2].rows).toHaveLength(3)
  })
})

describe('getKnockoutLineupRowCount', () => {
  it('returns 9 rows for round of 32 (quota 3 per position)', () => {
    expect(getKnockoutLineupRowCount(2)).toBe(9)
  })

  it('returns 3 rows for final (quota 1 per position)', () => {
    expect(getKnockoutLineupRowCount(7)).toBe(3)
  })
})

describe('isKnockoutLineupRowLocked', () => {
  it('locks row when kickoff already passed', () => {
    expect(
      isKnockoutLineupRowLocked('2020-01-01T12:00:00.000Z', new Date('2026-01-01T00:00:00.000Z')),
    ).toBe(true)
  })

  it('keeps row editable before kickoff', () => {
    expect(
      isKnockoutLineupRowLocked('2030-06-01T18:00:00.000Z', new Date('2026-01-01T00:00:00.000Z')),
    ).toBe(false)
  })
})

describe('isKnockoutLineupRowComplete', () => {
  it('excludes rows missing any field from save', () => {
    expect(
      isKnockoutLineupRowComplete({
        position: KnockoutPosition.Delantero,
        matchId: 'm1',
        playerName: '',
      }),
    ).toBe(false)
  })

  it('includes rows with position, match and player name', () => {
    expect(
      isKnockoutLineupRowComplete({
        position: KnockoutPosition.Defensor,
        matchId: 'm1',
        playerName: 'Romero',
      }),
    ).toBe(true)
  })
})

describe('buildKnockoutLineupSaveActions', () => {
  it('maps existing pickId to update and new rows to save', () => {
    const actions = buildKnockoutLineupSaveActions(
      [
        {
          rowIndex: 0,
          position: KnockoutPosition.Delantero,
          matchId: 'm1',
          playerName: 'Messi',
          pickId: 'pick-1',
          kickoffAt: '2030-06-01T18:00:00.000Z',
          locked: false,
        },
        {
          rowIndex: 1,
          position: KnockoutPosition.Mediocampista,
          matchId: 'm2',
          playerName: 'De Paul',
          kickoffAt: '2030-06-02T18:00:00.000Z',
          locked: false,
        },
      ],
      2,
    )

    expect(actions).toHaveLength(2)
    expect(actions[0]).toEqual({
      type: 'update',
      pickId: 'pick-1',
      body: {
        position: KnockoutPosition.Delantero,
        matchId: 'm1',
        playerName: 'Messi',
      },
    })
    expect(actions[1]).toEqual({
      type: 'save',
      body: {
        round: 2,
        position: KnockoutPosition.Mediocampista,
        matchId: 'm2',
        playerName: 'De Paul',
      },
    })
  })

  it('skips locked and incomplete rows', () => {
    const actions = buildKnockoutLineupSaveActions(
      [
        {
          rowIndex: 0,
          position: KnockoutPosition.Delantero,
          matchId: 'm1',
          playerName: 'Messi',
          kickoffAt: '2020-01-01T12:00:00.000Z',
          locked: true,
        },
        {
          rowIndex: 1,
          position: KnockoutPosition.Mediocampista,
          matchId: '',
          playerName: '',
          locked: false,
        },
      ],
      2,
    )

    expect(actions).toEqual([])
  })
})

describe('buildKnockoutLineupInitialRows', () => {
  it('prefills picks for the round and marks started matches as locked', () => {
    const rows = buildKnockoutLineupInitialRows(
      2,
      [basePick({ kickoffAt: '2020-01-01T12:00:00.000Z' })],
      [baseMatch({ kickoffAt: '2020-01-01T12:00:00.000Z' })],
      new Date('2026-01-01T00:00:00.000Z'),
    )

    expect(rows).toHaveLength(9)
    expect(rows[0]).toMatchObject({
      position: KnockoutPosition.Delantero,
      matchId: 'm1',
      playerName: 'Messi',
      pickId: 'pick-1',
      locked: true,
    })
  })
})

describe('resolveKnockoutLineupPicksForMatch', () => {
  it('returns only my picks before kickoff', () => {
    const myPicks = [basePick({ username: 'me' })]
    const allStarted = [basePick({ username: 'other', matchId: 'm1' })]

    const result = resolveKnockoutLineupPicksForMatch(
      'm1',
      '2030-06-01T18:00:00.000Z',
      myPicks,
      allStarted,
      new Date('2026-01-01T00:00:00.000Z'),
    )

    expect(result).toEqual(myPicks)
  })

  it('returns all started picks after kickoff', () => {
    const myPicks = [basePick({ username: 'me' })]
    const allStarted = [
      basePick({ username: 'me', pickId: 'pick-1' }),
      basePick({ username: 'other', pickId: 'pick-2' }),
    ]

    const result = resolveKnockoutLineupPicksForMatch(
      'm1',
      '2020-01-01T12:00:00.000Z',
      myPicks,
      allStarted,
      new Date('2026-01-01T00:00:00.000Z'),
    )

    expect(result).toHaveLength(2)
  })
})

describe('formatKnockoutLineupPickLine', () => {
  it('includes points when match is finished and points are assigned', () => {
    expect(formatKnockoutLineupPickLine(basePick({ points: 2 }), true)).toBe('Messi (DEL) · +2pts')
  })

  it('omits points before they are assigned', () => {
    expect(formatKnockoutLineupPickLine(basePick({ points: null }), true)).toBe('Messi (DEL)')
  })
})

describe('sumKnockoutLineupPickPoints', () => {
  it('sums assigned points across picks for a user', () => {
    expect(
      sumKnockoutLineupPickPoints([
        basePick({ points: 1 }),
        basePick({ points: 2, position: KnockoutPosition.Mediocampista }),
        basePick({ points: null, position: KnockoutPosition.Defensor }),
      ]),
    ).toBe(3)
  })

  it('returns 0 when no picks have points', () => {
    expect(sumKnockoutLineupPickPoints([basePick({ points: null })])).toBe(0)
  })
})
