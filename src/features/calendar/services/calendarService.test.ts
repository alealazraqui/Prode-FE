import { beforeEach, describe, expect, it, vi } from 'vitest'

import { httpClient } from '@/shared/api/httpClient'

import { CALENDAR_API_ROUTES, CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { DayEventType } from '../types/dayEventType'
import { MatchRound, MatchStatus, type Match } from '../types/match.types'
import { calendarService } from './calendarService'

vi.mock('@/shared/api/httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}))

const getMock = vi.mocked(httpClient.get)
const postMock = vi.mocked(httpClient.post)
const deleteMock = vi.mocked(httpClient.delete)

const sampleMatches: Match[] = [
  {
    matchId: 'wc26-m002',
    homeTeam: { name: 'México', code: 'MX' },
    awayTeam: { name: 'Polonia', code: 'PL' },
    homeGoals: null,
    awayGoals: null,
    kickoffAt: '2026-06-11T21:00:00.000Z',
    status: MatchStatus.Scheduled,
    round: MatchRound.FirstRound,
  },
  {
    matchId: 'wc26-m001',
    homeTeam: { name: 'Argentina', code: 'AR' },
    awayTeam: { name: 'Canadá', code: 'CA' },
    homeGoals: 2,
    awayGoals: 0,
    kickoffAt: '2026-06-11T19:00:00.000Z',
    status: MatchStatus.Finished,
    round: MatchRound.FirstRound,
  },
]

describe('calendarService.getMatches', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /matches and returns matches grouped and sorted by Argentina day', async () => {
    getMock.mockResolvedValueOnce({
      data: sampleMatches,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await calendarService.getMatches()

    expect(getMock).toHaveBeenCalledWith(CALENDAR_API_ROUTES.MATCHES)
    expect(result.sortedDays).toEqual(['2026-06-11'])
    expect(result.byDay['2026-06-11'].map((m) => m.matchId)).toEqual(['wc26-m001', 'wc26-m002'])
    expect(result.initialDay).toBe('2026-06-11')
  })

  it('returns empty structure when API returns no matches', async () => {
    getMock.mockResolvedValueOnce({
      data: [],
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await calendarService.getMatches()

    expect(result.sortedDays).toEqual([])
    expect(result.byDay).toEqual({})
    expect(result.initialDay).toBeDefined()
  })

  it('throws fixed message when API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(calendarService.getMatches()).rejects.toThrow(CALENDAR_MESSAGES.LOAD_ERROR)
  })

  it('throws fixed message on network or server errors', async () => {
    getMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(calendarService.getMatches()).rejects.toThrow(CALENDAR_MESSAGES.LOAD_ERROR)
  })

  it('filters out non-first-round matches before grouping', async () => {
    const mixedMatches: Match[] = [
      {
        matchId: 'wc26-r1',
        homeTeam: { name: 'Argentina', code: 'AR' },
        awayTeam: { name: 'Brasil', code: 'BR' },
        homeGoals: null,
        awayGoals: null,
        kickoffAt: '2026-06-11T19:00:00.000Z',
        status: MatchStatus.Scheduled,
        round: MatchRound.FirstRound,
      },
      {
        matchId: 'wc26-r2',
        homeTeam: { name: 'Francia', code: 'FR' },
        awayTeam: { name: 'Alemania', code: 'DE' },
        homeGoals: null,
        awayGoals: null,
        kickoffAt: '2026-06-11T22:00:00.000Z',
        status: MatchStatus.Scheduled,
        round: MatchRound.RoundOf32,
      },
    ]

    getMock.mockResolvedValueOnce({
      data: mixedMatches,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await calendarService.getMatches()

    expect(result.byDay['2026-06-11'].map((m) => m.matchId)).toEqual(['wc26-r1'])
  })

  it('returns empty structure when all matches are non-first-round', async () => {
    const roundOf32Matches: Match[] = [
      {
        matchId: 'wc26-r2a',
        homeTeam: { name: 'España', code: 'ES' },
        awayTeam: { name: 'Portugal', code: 'PT' },
        homeGoals: null,
        awayGoals: null,
        kickoffAt: '2026-06-20T19:00:00.000Z',
        status: MatchStatus.Scheduled,
        round: MatchRound.RoundOf32,
      },
    ]

    getMock.mockResolvedValueOnce({
      data: roundOf32Matches,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await calendarService.getMatches()

    expect(result.sortedDays).toEqual([])
    expect(result.byDay).toEqual({})
  })
})

describe('calendarService.getEventType', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('gets /event-type and returns all day events with optional steal context', async () => {
    const dayEvent = {
      today: '2026-06-11',
      days: {
        '2026-06-11': { eventType: DayEventType.Robo },
        '2026-06-15': { eventType: DayEventType.Jugadores },
      },
      stealContext: {
        currentUserIsSteal: true,
        blockedUsernames: ['blocked-user'],
      },
    }

    getMock.mockResolvedValueOnce({
      data: dayEvent,
    } as Awaited<ReturnType<typeof httpClient.get>>)

    const result = await calendarService.getEventType()

    expect(getMock).toHaveBeenCalledWith(CALENDAR_API_ROUTES.EVENT_TYPE)
    expect(result).toEqual(dayEvent)
  })

  it('throws fixed message when event-type API responds with error', async () => {
    getMock.mockRejectedValueOnce({ response: { status: 500 } })

    await expect(calendarService.getEventType()).rejects.toThrow(CALENDAR_MESSAGES.EVENT_TYPE_LOAD_ERROR)
  })
})

describe('calendarService.createStealPick', () => {
  const stealPickBody = {
    calendarDate: '2026-06-11',
    matchId: 'wc26-m001',
    victimUsername: 'victim.user',
  }

  beforeEach(() => {
    postMock.mockReset()
  })

  it('posts /steal-picks with calendarDate, matchId and victimUsername on success', async () => {
    postMock.mockResolvedValueOnce({} as Awaited<ReturnType<typeof httpClient.post>>)

    await calendarService.createStealPick(stealPickBody)

    expect(postMock).toHaveBeenCalledWith(CALENDAR_API_ROUTES.STEAL_PICKS, stealPickBody)
  })

  it('throws STEAL_PICK_BLOCKED when API responds with 409', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 409 } })

    await expect(calendarService.createStealPick(stealPickBody)).rejects.toThrow(
      CALENDAR_MESSAGES.STEAL_PICK_BLOCKED,
    )
  })

  it('throws STEAL_PICK_KICKOFF_PASSED when API responds with 400', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 400 } })

    await expect(calendarService.createStealPick(stealPickBody)).rejects.toThrow(
      CALENDAR_MESSAGES.STEAL_PICK_KICKOFF_PASSED,
    )
  })

  it('throws STEAL_PICK_ERROR on network or server errors', async () => {
    postMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(calendarService.createStealPick(stealPickBody)).rejects.toThrow(
      CALENDAR_MESSAGES.STEAL_PICK_ERROR,
    )
  })
})

describe('calendarService.createAlterPick', () => {
  const alterPickBody = {
    calendarDate: '2026-06-20',
    matchId: 'wc26-m001',
    victimUsername: 'victim.user',
    side: 'home' as const,
    delta: 1 as const,
  }

  beforeEach(() => {
    postMock.mockReset()
  })

  it('posts /alter-picks with the complete alteration body on success', async () => {
    postMock.mockResolvedValueOnce({} as Awaited<ReturnType<typeof httpClient.post>>)

    await calendarService.createAlterPick(alterPickBody)

    expect(postMock).toHaveBeenCalledWith(CALENDAR_API_ROUTES.ALTER_PICKS, alterPickBody)
  })

  it('throws ALTER_PICK_CONFLICT when API responds with 409', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 409 } })

    await expect(calendarService.createAlterPick(alterPickBody)).rejects.toThrow(
      CALENDAR_MESSAGES.ALTER_PICK_CONFLICT,
    )
  })

  it('throws ALTER_PICK_INVALID when API responds with 400', async () => {
    postMock.mockRejectedValueOnce({ response: { status: 400 } })

    await expect(calendarService.createAlterPick(alterPickBody)).rejects.toThrow(
      CALENDAR_MESSAGES.ALTER_PICK_INVALID,
    )
  })

  it('throws ALTER_PICK_ERROR on network or server errors', async () => {
    postMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(calendarService.createAlterPick(alterPickBody)).rejects.toThrow(
      CALENDAR_MESSAGES.ALTER_PICK_ERROR,
    )
  })
})

describe('calendarService.deleteStealPick', () => {
  beforeEach(() => {
    deleteMock.mockReset()
  })

  it('deletes /steal-picks on success', async () => {
    deleteMock.mockResolvedValueOnce({} as Awaited<ReturnType<typeof httpClient.delete>>)

    await calendarService.deleteStealPick()

    expect(deleteMock).toHaveBeenCalledWith(CALENDAR_API_ROUTES.STEAL_PICKS)
  })

  it('throws STEAL_PICK_KICKOFF_PASSED when API responds with 400', async () => {
    deleteMock.mockRejectedValueOnce({ response: { status: 400 } })

    await expect(calendarService.deleteStealPick()).rejects.toThrow(
      CALENDAR_MESSAGES.STEAL_PICK_KICKOFF_PASSED,
    )
  })

  it('throws STEAL_PICK_DELETE_NOT_FOUND when API responds with 404', async () => {
    deleteMock.mockRejectedValueOnce({ response: { status: 404 } })

    await expect(calendarService.deleteStealPick()).rejects.toThrow(
      CALENDAR_MESSAGES.STEAL_PICK_DELETE_NOT_FOUND,
    )
  })

  it('throws STEAL_PICK_DELETE_ERROR on network or server errors', async () => {
    deleteMock.mockRejectedValueOnce(new Error('Network Error'))

    await expect(calendarService.deleteStealPick()).rejects.toThrow(
      CALENDAR_MESSAGES.STEAL_PICK_DELETE_ERROR,
    )
  })
})
