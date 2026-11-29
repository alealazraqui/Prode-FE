import { httpClient } from '@/shared/api/httpClient'

import { CALENDAR_API_ROUTES, CALENDAR_MESSAGES } from '../constants/calendar.constants'
import type { CreateAlterPickRequest } from '../types/alter.types'
import { MatchRound } from '../types/match.types'
import type { CalendarMatchesData, DayEventsResponse, Match } from '../types/match.types'
import {
  getSortedMatchDays,
  groupMatchesByArgentinaDay,
  resolveInitialDay,
  sortMatchesByKickoff,
} from '../utils/calendarDayUtils'

export type CreateStealPickRequest = {
  calendarDate: string
  matchId: string
  victimUsername: string
}

function mapStealPickMutationError(
  error: unknown,
  messages: { kickoff: string; notFound?: string; generic: string },
): Error {
  const status = (error as { response?: { status?: number } }).response?.status

  if (status === 409) {
    return new Error(CALENDAR_MESSAGES.STEAL_PICK_BLOCKED)
  }

  if (status === 400) {
    return new Error(messages.kickoff)
  }

  if (status === 404 && messages.notFound != null) {
    return new Error(messages.notFound)
  }

  return new Error(messages.generic)
}

function buildCalendarData(matches: Match[]): CalendarMatchesData {
  const firstRoundMatches = matches.filter((m) => m.round === MatchRound.FirstRound)
  const sortedMatches = sortMatchesByKickoff(firstRoundMatches)
  const byDay = groupMatchesByArgentinaDay(sortedMatches)
  const sortedDays = getSortedMatchDays(byDay)
  const initialDay = resolveInitialDay(sortedDays)

  return { byDay, sortedDays, initialDay }
}

function mapAlterPickMutationError(error: unknown): Error {
  const status = (error as { response?: { status?: number } }).response?.status

  if (status === 409) {
    return new Error(CALENDAR_MESSAGES.ALTER_PICK_CONFLICT)
  }

  if (status === 400) {
    return new Error(CALENDAR_MESSAGES.ALTER_PICK_INVALID)
  }

  return new Error(CALENDAR_MESSAGES.ALTER_PICK_ERROR)
}

export const calendarService = {
  async getMatches(): Promise<CalendarMatchesData> {
    try {
      const response = await httpClient.get<Match[]>(CALENDAR_API_ROUTES.MATCHES)
      return buildCalendarData(response.data)
    } catch {
      throw new Error(CALENDAR_MESSAGES.LOAD_ERROR)
    }
  },

  async getEventType(): Promise<DayEventsResponse> {
    try {
      const response = await httpClient.get<DayEventsResponse>(CALENDAR_API_ROUTES.EVENT_TYPE)
      return response.data
    } catch {
      throw new Error(CALENDAR_MESSAGES.EVENT_TYPE_LOAD_ERROR)
    }
  },

  async createStealPick(body: CreateStealPickRequest): Promise<void> {
    try {
      await httpClient.post(CALENDAR_API_ROUTES.STEAL_PICKS, body)
    } catch (error) {
      throw mapStealPickMutationError(error, {
        kickoff: CALENDAR_MESSAGES.STEAL_PICK_KICKOFF_PASSED,
        generic: CALENDAR_MESSAGES.STEAL_PICK_ERROR,
      })
    }
  },

  async deleteStealPick(): Promise<void> {
    try {
      await httpClient.delete(CALENDAR_API_ROUTES.STEAL_PICKS)
    } catch (error) {
      throw mapStealPickMutationError(error, {
        kickoff: CALENDAR_MESSAGES.STEAL_PICK_KICKOFF_PASSED,
        notFound: CALENDAR_MESSAGES.STEAL_PICK_DELETE_NOT_FOUND,
        generic: CALENDAR_MESSAGES.STEAL_PICK_DELETE_ERROR,
      })
    }
  },

  async createAlterPick(body: CreateAlterPickRequest): Promise<void> {
    try {
      await httpClient.post(CALENDAR_API_ROUTES.ALTER_PICKS, body)
    } catch (error) {
      throw mapAlterPickMutationError(error)
    }
  },
}
