import { CALENDAR_TIMEZONE } from '../constants/calendar.constants'
import type { Match } from '../types/match.types'

const DAY_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: CALENDAR_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const TIME_FORMATTER = new Intl.DateTimeFormat('es-AR', {
  timeZone: CALENDAR_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const DAY_LABEL_FORMATTER = new Intl.DateTimeFormat('es-AR', {
  timeZone: CALENDAR_TIMEZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function getArgentinaDayKey(date: Date): string {
  return DAY_KEY_FORMATTER.format(date)
}

export function getTodayArgentinaDayKey(now = new Date()): string {
  return getArgentinaDayKey(now)
}

export function parseDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
}

export function dayKeyToUtcMs(dayKey: string): number {
  return parseDayKey(dayKey).getTime()
}

export function sortMatchesByKickoff(matches: Match[]): Match[] {
  return [...matches].sort(
    (a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime(),
  )
}

export function groupMatchesByArgentinaDay(matches: Match[]): Record<string, Match[]> {
  const grouped: Record<string, Match[]> = {}

  for (const match of matches) {
    const dayKey = getArgentinaDayKey(new Date(match.kickoffAt))
    if (!grouped[dayKey]) {
      grouped[dayKey] = []
    }
    grouped[dayKey].push(match)
  }

  for (const dayKey of Object.keys(grouped)) {
    grouped[dayKey] = sortMatchesByKickoff(grouped[dayKey])
  }

  return grouped
}

export function getSortedMatchDays(byDay: Record<string, Match[]>): string[] {
  return Object.keys(byDay).sort((a, b) => dayKeyToUtcMs(a) - dayKeyToUtcMs(b))
}

export function snapToNearestMatchDay(dayKey: string, sortedDays: string[]): string {
  if (sortedDays.length === 0) return dayKey
  if (sortedDays.includes(dayKey)) return dayKey

  const targetMs = dayKeyToUtcMs(dayKey)
  let nearest = sortedDays[0]
  let minDistance = Math.abs(dayKeyToUtcMs(nearest) - targetMs)

  for (const candidate of sortedDays.slice(1)) {
    const distance = Math.abs(dayKeyToUtcMs(candidate) - targetMs)
    if (distance < minDistance) {
      minDistance = distance
      nearest = candidate
    }
  }

  return nearest
}

export function resolveInitialDay(sortedDays: string[], todayKey = getTodayArgentinaDayKey()): string {
  if (sortedDays.length === 0) return todayKey
  if (sortedDays.includes(todayKey)) return todayKey
  return snapToNearestMatchDay(todayKey, sortedDays)
}

export function getPreviousMatchDay(currentDay: string, sortedDays: string[]): string | null {
  const index = sortedDays.indexOf(currentDay)
  if (index <= 0) return null
  return sortedDays[index - 1] ?? null
}

export function getNextMatchDay(currentDay: string, sortedDays: string[]): string | null {
  const index = sortedDays.indexOf(currentDay)
  if (index < 0 || index >= sortedDays.length - 1) return null
  return sortedDays[index + 1] ?? null
}

export function formatKickoffTime(kickoffAt: string): string {
  return TIME_FORMATTER.format(new Date(kickoffAt))
}

/** Fecha compacta dd/mm en zona Argentina (para listados multi-día, ej. eliminatorias). */
export function formatKickoffDate(kickoffAt: string): string {
  const dayKey = getArgentinaDayKey(new Date(kickoffAt))
  const [, month, day] = dayKey.split('-')
  return `${day}/${month}`
}

export function formatDayLabel(dayKey: string): string {
  const label = DAY_LABEL_FORMATTER.format(parseDayKey(dayKey))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatScore(homeGoals: number | null, awayGoals: number | null): string {
  if (homeGoals == null || awayGoals == null) return '- -'
  return `${homeGoals} - ${awayGoals}`
}
