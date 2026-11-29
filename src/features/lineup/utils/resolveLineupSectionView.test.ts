import { describe, expect, it } from 'vitest'

import { DayEventType } from '@/features/calendar/types/dayEventType'
import { MatchStatus, type Match } from '@/features/calendar/types/match.types'

import { LineupSectionView, resolveLineupSectionView } from './resolveLineupSectionView'

function buildMatch(kickoffAt: string): Match {
  return {
    matchId: 'm1',
    homeTeam: { name: 'Argentina', code: 'AR' },
    awayTeam: { name: 'Brasil', code: 'BR' },
    homeGoals: null,
    awayGoals: null,
    kickoffAt,
    status: MatchStatus.Scheduled,
    round: 1,
  }
}

describe('resolveLineupSectionView', () => {
  const todayKey = '2026-06-15'
  const pastKey = '2026-06-14'
  const futureKey = '2026-06-16'

  it('oculta la sección cuando el día no es de tipo players', () => {
    expect(
      resolveLineupSectionView({
        eventType: DayEventType.Comun,
        selectedDay: todayKey,
        todayKey,
        dayMatches: [],
      }),
    ).toBe(LineupSectionView.Hidden)
  })

  it('muestra placeholder en día futuro players', () => {
    expect(
      resolveLineupSectionView({
        eventType: DayEventType.Jugadores,
        selectedDay: futureKey,
        todayKey,
        dayMatches: [],
      }),
    ).toBe(LineupSectionView.Placeholder)
  })

  it('muestra placeholder en hoy players antes del primer kickoff', () => {
    const now = new Date('2026-06-15T10:00:00.000Z')

    expect(
      resolveLineupSectionView({
        eventType: DayEventType.Jugadores,
        selectedDay: todayKey,
        todayKey,
        dayMatches: [buildMatch('2026-06-15T18:00:00.000Z')],
        now,
      }),
    ).toBe(LineupSectionView.Placeholder)
  })

  it('muestra tabla con puntaje en hoy players después del primer kickoff', () => {
    const now = new Date('2026-06-15T20:00:00.000Z')

    expect(
      resolveLineupSectionView({
        eventType: DayEventType.Jugadores,
        selectedDay: todayKey,
        todayKey,
        dayMatches: [buildMatch('2026-06-15T18:00:00.000Z')],
        now,
      }),
    ).toBe(LineupSectionView.Table)
  })

  it('muestra tabla con puntaje en día pasado players', () => {
    expect(
      resolveLineupSectionView({
        eventType: DayEventType.Jugadores,
        selectedDay: pastKey,
        todayKey,
        dayMatches: [],
      }),
    ).toBe(LineupSectionView.Table)
  })
})
