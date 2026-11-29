import { describe, expect, it, vi } from 'vitest'

import { MatchStatus, type Match } from '../types/match.types'
import {
  formatKickoffDate,
  formatScore,
  getArgentinaDayKey,
  getNextMatchDay,
  getPreviousMatchDay,
  getSortedMatchDays,
  groupMatchesByArgentinaDay,
  resolveInitialDay,
  snapToNearestMatchDay,
  sortMatchesByKickoff,
} from './calendarDayUtils'

function buildMatch(overrides: Partial<Match> & Pick<Match, 'matchId' | 'kickoffAt'>): Match {
  return {
    homeTeam: { name: 'Argentina', code: 'AR' },
    awayTeam: { name: 'Brasil', code: 'BR' },
    homeGoals: null,
    awayGoals: null,
    status: MatchStatus.Scheduled,
    round: 1,
    ...overrides,
  }
}

describe('calendarDayUtils', () => {
  it('agrupa por día Argentina y ordena por hora', () => {
    const matches = [
      buildMatch({ matchId: 'm2', kickoffAt: '2026-06-15T02:00:00.000Z' }),
      buildMatch({ matchId: 'm1', kickoffAt: '2026-06-14T21:00:00.000Z' }),
      buildMatch({ matchId: 'm3', kickoffAt: '2026-06-15T23:00:00.000Z' }),
    ]

    const grouped = groupMatchesByArgentinaDay(matches)
    const days = getSortedMatchDays(grouped)

    expect(days).toEqual(['2026-06-14', '2026-06-15'])
    expect(grouped['2026-06-14'].map((m) => m.matchId)).toEqual(['m1', 'm2'])
    expect(grouped['2026-06-15'].map((m) => m.matchId)).toEqual(['m3'])
  })

  it('ordena partidos por kickoff ascendente', () => {
    const sorted = sortMatchesByKickoff([
      buildMatch({ matchId: 'b', kickoffAt: '2026-06-20T18:00:00.000Z' }),
      buildMatch({ matchId: 'a', kickoffAt: '2026-06-20T15:00:00.000Z' }),
    ])

    expect(sorted.map((m) => m.matchId)).toEqual(['a', 'b'])
  })

  it('resuelve día inicial con hoy si hay partidos', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-14T15:00:00.000Z'))

    const sortedDays = ['2026-06-13', '2026-06-14', '2026-06-16']
    expect(resolveInitialDay(sortedDays)).toBe('2026-06-14')

    vi.useRealTimers()
  })

  it('hace snap al día más cercano si hoy no tiene partidos', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-14T15:00:00.000Z'))

    const sortedDays = ['2026-06-10', '2026-06-18']
    expect(resolveInitialDay(sortedDays)).toBe('2026-06-10')
    expect(snapToNearestMatchDay('2026-06-14', sortedDays)).toBe('2026-06-10')

    vi.useRealTimers()
  })

  it('navega prev/next saltando días vacíos y respeta extremos', () => {
    const sortedDays = ['2026-06-10', '2026-06-12', '2026-06-15']

    expect(getPreviousMatchDay('2026-06-10', sortedDays)).toBeNull()
    expect(getPreviousMatchDay('2026-06-12', sortedDays)).toBe('2026-06-10')
    expect(getNextMatchDay('2026-06-15', sortedDays)).toBeNull()
    expect(getNextMatchDay('2026-06-10', sortedDays)).toBe('2026-06-12')
  })

  it('formatea resultado pendiente y con goles', () => {
    expect(formatScore(null, null)).toBe('- -')
    expect(formatScore(2, 1)).toBe('2 - 1')
  })

  it('asigna día AR correcto cerca de medianoche UTC', () => {
    const lateUtc = new Date('2026-06-15T02:30:00.000Z')
    expect(getArgentinaDayKey(lateUtc)).toBe('2026-06-14')
  })

  it('formatea fecha compacta dd/mm en Argentina', () => {
    expect(formatKickoffDate('2026-06-28T23:00:00.000Z')).toBe('28/06')
  })
})
