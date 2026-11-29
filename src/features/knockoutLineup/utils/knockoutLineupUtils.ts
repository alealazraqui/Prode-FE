import type { Match } from '@/features/calendar/types/match.types'
import { isPostKickoff } from '@/features/predictions/utils/isPostKickoff'

import { KNOCKOUT_POSITION_ABBREV } from '../constants/knockoutLineup.constants'
import {
  KNOCKOUT_LINEUP_QUOTA,
  KnockoutPosition,
  type KnockoutLineupQuotaRound,
  type KnockoutPlayerPick,
  type SaveKnockoutPlayerPickRequest,
  type UpdateKnockoutPlayerPickRequest,
} from '../types/knockoutLineup.types'

export type KnockoutLineupRowState = {
  rowIndex: number
  position: KnockoutPosition | ''
  matchId: string
  playerName: string
  pickId?: string
  kickoffAt?: string
  locked: boolean
}

export type KnockoutLineupSaveAction =
  | { type: 'save'; body: SaveKnockoutPlayerPickRequest }
  | { type: 'update'; pickId: string; body: UpdateKnockoutPlayerPickRequest }

const KNOCKOUT_LINEUP_POSITIONS = [
  KnockoutPosition.Delantero,
  KnockoutPosition.Mediocampista,
  KnockoutPosition.Defensor,
] as const

export function getKnockoutLineupRowCount(round: number): number {
  const quota = KNOCKOUT_LINEUP_QUOTA[round as KnockoutLineupQuotaRound]
  if (quota == null) return 0
  return quota * KNOCKOUT_LINEUP_POSITIONS.length
}

export function buildKnockoutLineupRowSlots(round: number): Array<{
  position: KnockoutPosition
  slotIndex: number
}> {
  const quota = KNOCKOUT_LINEUP_QUOTA[round as KnockoutLineupQuotaRound]
  if (quota == null) return []

  const slots: Array<{ position: KnockoutPosition; slotIndex: number }> = []
  for (const position of KNOCKOUT_LINEUP_POSITIONS) {
    for (let slotIndex = 0; slotIndex < quota; slotIndex += 1) {
      slots.push({ position, slotIndex })
    }
  }
  return slots
}

export function isKnockoutLineupRowLocked(
  kickoffAt: string | undefined,
  now = new Date(),
): boolean {
  if (kickoffAt == null || kickoffAt === '') return false
  return isPostKickoff(kickoffAt, now)
}

export function isKnockoutLineupRowComplete(row: {
  position: string
  matchId: string
  playerName: string
}): boolean {
  return (
    row.position !== '' && row.matchId.trim() !== '' && row.playerName.trim().length > 0
  )
}

export function resolveRowKickoffAt(
  matchId: string,
  matches: Match[],
  savedKickoffAt?: string,
): string | undefined {
  if (savedKickoffAt != null && savedKickoffAt !== '') return savedKickoffAt
  if (matchId === '') return undefined
  return matches.find((match) => match.matchId === matchId)?.kickoffAt
}

export function getKnockoutLineupQuota(round: number): number {
  return KNOCKOUT_LINEUP_QUOTA[round as KnockoutLineupQuotaRound] ?? 0
}

export function groupKnockoutLineupRowsByPosition(
  rows: KnockoutLineupRowState[],
): Array<{ position: KnockoutPosition; rows: KnockoutLineupRowState[] }> {
  return KNOCKOUT_LINEUP_POSITIONS.map((position) => ({
    position,
    rows: rows.filter((row) => row.position === position),
  }))
}

export function buildKnockoutLineupInitialRows(
  round: number,
  myPicks: KnockoutPlayerPick[],
  matches: Match[],
  now = new Date(),
): KnockoutLineupRowState[] {
  const slots = buildKnockoutLineupRowSlots(round)
  const roundPicks = myPicks.filter((pick) => pick.round === round)
  const picksByPosition = new Map<KnockoutPosition, KnockoutPlayerPick[]>()

  for (const pick of roundPicks) {
    const current = picksByPosition.get(pick.position) ?? []
    current.push(pick)
    picksByPosition.set(pick.position, current)
  }

  return slots.map(({ position, slotIndex }, rowIndex) => {
    const pick = picksByPosition.get(position)?.[slotIndex]
    const matchId = pick?.matchId ?? ''
    const kickoffAt = resolveRowKickoffAt(matchId, matches, pick?.kickoffAt)

    return {
      rowIndex,
      position: pick?.position ?? position,
      matchId,
      playerName: pick?.playerName ?? '',
      pickId: pick?.pickId,
      kickoffAt,
      locked: isKnockoutLineupRowLocked(kickoffAt, now),
    }
  })
}

export function buildKnockoutLineupSaveActions(
  rows: KnockoutLineupRowState[],
  round: number,
): KnockoutLineupSaveAction[] {
  return rows
    .filter((row) => !row.locked && isKnockoutLineupRowComplete(row))
    .map((row) => {
      const body = {
        position: row.position as KnockoutPosition,
        matchId: row.matchId,
        playerName: row.playerName.trim(),
      }

      if (row.pickId != null) {
        return { type: 'update' as const, pickId: row.pickId, body }
      }

      return { type: 'save' as const, body: { ...body, round } }
    })
}

export function formatKnockoutMatchLabel(match: Match): string {
  return `${match.homeTeam.name} vs ${match.awayTeam.name}`
}

export function resolveKnockoutLineupPicksForMatch(
  matchId: string,
  kickoffAt: string,
  myPicks: KnockoutPlayerPick[],
  allStartedPicks: KnockoutPlayerPick[],
  now = new Date(),
): KnockoutPlayerPick[] {
  if (isKnockoutLineupRowLocked(kickoffAt, now)) {
    return allStartedPicks.filter((pick) => pick.matchId === matchId)
  }
  return myPicks.filter((pick) => pick.matchId === matchId)
}

export function groupKnockoutLineupPicksByUsername(
  picks: KnockoutPlayerPick[],
): Map<string, KnockoutPlayerPick[]> {
  const grouped = new Map<string, KnockoutPlayerPick[]>()

  for (const pick of picks) {
    const current = grouped.get(pick.username) ?? []
    current.push(pick)
    grouped.set(pick.username, current)
  }

  return grouped
}

export function formatKnockoutLineupPickLine(
  pick: KnockoutPlayerPick,
  showPoints: boolean,
): string {
  const positionAbbrev = KNOCKOUT_POSITION_ABBREV[pick.position]
  let line = `${pick.playerName} (${positionAbbrev})`
  if (showPoints && pick.points != null) {
    line += ` · +${pick.points}pts`
  }
  return line
}

export function formatKnockoutLineupPicksForUser(
  picks: KnockoutPlayerPick[],
  showPoints: boolean,
): string {
  return picks.map((pick) => formatKnockoutLineupPickLine(pick, showPoints)).join(' · ')
}

export function sumKnockoutLineupPickPoints(picks: KnockoutPlayerPick[]): number {
  return picks.reduce((total, pick) => total + (pick.points ?? 0), 0)
}
