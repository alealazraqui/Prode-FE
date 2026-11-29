import { describe, expect, it } from 'vitest'

import type { GetLineupPicksResponse, LineupPick } from '../types/lineup.types'

import { getLineupPicksForDay } from './getLineupPicksForDay'
import { LineupSectionView } from './resolveLineupSectionView'

function buildPick(eventDay: string, username: string): LineupPick {
  return {
    eventDay,
    username,
    alias: username,
    defensor: 'Def',
    mediocampista: 'Med',
    delantero: 'Del',
    points: 3,
  }
}

describe('getLineupPicksForDay', () => {
  const lineupPicks: GetLineupPicksResponse = {
    allPastPicks: [buildPick('2026-06-14', 'user-a'), buildPick('2026-06-15', 'user-b')],
    myFuturePicks: [buildPick('2026-06-16', 'me')],
  }

  it('devuelve vacío en hidden o placeholder', () => {
    expect(getLineupPicksForDay(lineupPicks, '2026-06-16', LineupSectionView.Hidden)).toEqual([])
    expect(getLineupPicksForDay(lineupPicks, '2026-06-16', LineupSectionView.Placeholder)).toEqual([])
  })

  it('filtra allPastPicks en tabla de día pasado', () => {
    expect(getLineupPicksForDay(lineupPicks, '2026-06-14', LineupSectionView.Table)).toEqual([
      buildPick('2026-06-14', 'user-a'),
    ])
  })

  it('filtra allPastPicks en tabla de hoy post-kickoff', () => {
    expect(getLineupPicksForDay(lineupPicks, '2026-06-15', LineupSectionView.Table)).toEqual([
      buildPick('2026-06-15', 'user-b'),
    ])
  })
})
