import type { DayEventsResponse } from '../types/match.types'
import { DayEventType } from '../types/dayEventType'
import { getTodayArgentinaDayKey } from './calendarDayUtils'

type LegacyDayEventType = 'common' | 'players' | 'steal'

type LegacyDayEventResponse = {
  eventType: LegacyDayEventType
  currentUserIsSteal?: boolean
  blockedUsernames?: string[]
}

const LEGACY_EVENT_TYPE_MAP: Record<LegacyDayEventType, DayEventType> = {
  common: DayEventType.Comun,
  steal: DayEventType.Robo,
  players: DayEventType.Jugadores,
}

function isDayEventsResponse(data: unknown): data is DayEventsResponse {
  return (
    typeof data === 'object' &&
    data != null &&
    'days' in data &&
    typeof (data as DayEventsResponse).days === 'object' &&
    (data as DayEventsResponse).days != null
  )
}

function isLegacyDayEventResponse(data: unknown): data is LegacyDayEventResponse {
  return typeof data === 'object' && data != null && 'eventType' in data
}

/** Maps pre-deploy API shape (single day) to the current multi-day contract. */
export function normalizeDayEventsResponse(data: unknown): DayEventsResponse {
  if (isDayEventsResponse(data)) {
    return data
  }

  const today = getTodayArgentinaDayKey()

  if (isLegacyDayEventResponse(data)) {
    const eventType = LEGACY_EVENT_TYPE_MAP[data.eventType] ?? DayEventType.Comun
    const days =
      eventType === DayEventType.Comun ? {} : { [today]: { eventType } }

    return {
      today,
      days,
      stealContext:
        eventType === DayEventType.Robo
          ? {
              currentUserIsSteal: data.currentUserIsSteal ?? false,
              blockedUsernames: data.blockedUsernames ?? [],
              availableMatchIds: [],
            }
          : undefined,
    }
  }

  return { today, days: {} }
}
