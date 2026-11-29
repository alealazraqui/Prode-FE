import type { DayEventType } from './dayEventType'
import type { AlterContext } from './alter.types'

export const MatchStatus = {
  Scheduled: 1,
  Finished: 2,
} as const

export type MatchStatus = (typeof MatchStatus)[keyof typeof MatchStatus]

export type MatchTeam = {
  name: string
  code: string | null
}

export const MatchRound = {
  FirstRound: 1,
  RoundOf32: 2,
  RoundOf16: 3,
  QuarterFinal: 4,
  SemiFinal: 5,
  ThirdPlace: 6,
  Final: 7,
} as const

export type MatchRound = (typeof MatchRound)[keyof typeof MatchRound]

export type Match = {
  matchId: string
  homeTeam: MatchTeam
  awayTeam: MatchTeam
  homeGoals: number | null
  awayGoals: number | null
  kickoffAt: string
  status: MatchStatus
  round: number
}

export type CalendarMatchesData = {
  byDay: Record<string, Match[]>
  sortedDays: string[]
  initialDay: string
}

export type DayEventInfo = {
  eventType: DayEventType
}

export type StealContext = {
  currentUserIsSteal: boolean
  blockedUsernames: string[]
  availableMatchIds: string[]
}

export type DayEventsResponse = {
  today: string
  days: Record<string, DayEventInfo>
  stealContext?: StealContext
  alterContext?: AlterContext
}

/** Steal actions context — only populated when viewing today on a robo day. */
export type DayEventContext = StealContext & {
  eventType: typeof DayEventType.Robo
}
