import { describe, expect, it } from 'vitest'

import { DayEventType } from '../types/dayEventType'
import { normalizeDayEventsResponse } from './normalizeDayEventsResponse'

describe('normalizeDayEventsResponse', () => {
  describe('current API shape', () => {
    it('passes through a valid DayEventsResponse unchanged', () => {
      const input = {
        today: '2026-06-07',
        days: {
          '2026-06-07': { eventType: DayEventType.Robo },
          '2026-06-10': { eventType: DayEventType.Jugadores },
        },
        stealContext: {
          currentUserIsSteal: true,
          blockedUsernames: ['blocked.user'],
          availableMatchIds: ['wc26-m001', 'wc26-m003'],
        },
      }

      expect(normalizeDayEventsResponse(input)).toEqual(input)
    })

    it('passes through a response without stealContext', () => {
      const input = {
        today: '2026-06-10',
        days: { '2026-06-10': { eventType: DayEventType.Jugadores } },
      }

      expect(normalizeDayEventsResponse(input)).toEqual(input)
    })

    it('preserves availableMatchIds from the API response', () => {
      const input = {
        today: '2026-06-07',
        days: { '2026-06-07': { eventType: DayEventType.Robo } },
        stealContext: {
          currentUserIsSteal: true,
          blockedUsernames: [],
          availableMatchIds: ['wc26-m002', 'wc26-m004'],
        },
      }

      const result = normalizeDayEventsResponse(input)

      expect(result.stealContext?.availableMatchIds).toEqual(['wc26-m002', 'wc26-m004'])
    })
  })

  describe('legacy API shape', () => {
    it('sets availableMatchIds to empty array when normalizing a legacy steal day response', () => {
      const legacyInput = {
        eventType: 'steal',
        currentUserIsSteal: true,
        blockedUsernames: ['blocked.user'],
      }

      const result = normalizeDayEventsResponse(legacyInput)

      expect(result.stealContext?.availableMatchIds).toEqual([])
    })

    it('preserves currentUserIsSteal and blockedUsernames from the legacy shape', () => {
      const legacyInput = {
        eventType: 'steal',
        currentUserIsSteal: true,
        blockedUsernames: ['user-a', 'user-b'],
      }

      const result = normalizeDayEventsResponse(legacyInput)

      expect(result.stealContext).toEqual({
        currentUserIsSteal: true,
        blockedUsernames: ['user-a', 'user-b'],
        availableMatchIds: [],
      })
    })

    it('does not set stealContext for a legacy non-steal day', () => {
      const legacyInput = { eventType: 'common' }

      const result = normalizeDayEventsResponse(legacyInput)

      expect(result.stealContext).toBeUndefined()
    })

    it('defaults currentUserIsSteal to false and blockedUsernames to empty when absent in legacy shape', () => {
      const legacyInput = { eventType: 'steal' }

      const result = normalizeDayEventsResponse(legacyInput)

      expect(result.stealContext).toEqual({
        currentUserIsSteal: false,
        blockedUsernames: [],
        availableMatchIds: [],
      })
    })
  })

  describe('unknown or null input', () => {
    it('returns empty structure for null input', () => {
      const result = normalizeDayEventsResponse(null)

      expect(result.days).toEqual({})
      expect(result.stealContext).toBeUndefined()
    })

    it('returns empty structure for unknown shape', () => {
      const result = normalizeDayEventsResponse({ something: 'unexpected' })

      expect(result.days).toEqual({})
    })
  })
})
