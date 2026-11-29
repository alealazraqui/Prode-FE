import { DayEventType } from '@/features/calendar/types/dayEventType'
import type { Match } from '@/features/calendar/types/match.types'
import { dayKeyToUtcMs } from '@/features/calendar/utils/calendarDayUtils'
import { isPostKickoff } from '@/features/predictions/utils/isPostKickoff'

export const LineupSectionView = {
  Hidden: 'hidden',
  Placeholder: 'placeholder',
  Table: 'table',
} as const

export type LineupSectionView = (typeof LineupSectionView)[keyof typeof LineupSectionView]

type ResolveLineupSectionViewInput = {
  eventType?: string
  selectedDay: string
  todayKey: string
  dayMatches: Match[]
  now?: Date
}

function hasFirstKickoffPassed(dayMatches: Match[], now: Date): boolean {
  if (dayMatches.length === 0) return false

  let earliestKickoffMs = Number.POSITIVE_INFINITY

  for (const match of dayMatches) {
    const kickoffMs = new Date(match.kickoffAt).getTime()
    if (kickoffMs < earliestKickoffMs) {
      earliestKickoffMs = kickoffMs
    }
  }

  return isPostKickoff(new Date(earliestKickoffMs).toISOString(), now)
}

export function resolveLineupSectionView(input: ResolveLineupSectionViewInput): LineupSectionView {
  const { eventType, selectedDay, todayKey, dayMatches, now = new Date() } = input

  if (eventType !== DayEventType.Jugadores) {
    return LineupSectionView.Hidden
  }

  const selectedMs = dayKeyToUtcMs(selectedDay)
  const todayMs = dayKeyToUtcMs(todayKey)

  if (selectedMs > todayMs) {
    return LineupSectionView.Placeholder
  }

  const isPostKickoffDay =
    selectedMs < todayMs || hasFirstKickoffPassed(dayMatches, now)

  if (isPostKickoffDay) {
    return LineupSectionView.Table
  }

  return LineupSectionView.Placeholder
}
