import type { Match } from '@/features/calendar/types/match.types'

export type KnockoutRoundData = {
  round: number
  label: string
  matches: Match[]
}

export type KnockoutMatchesData = {
  rounds: KnockoutRoundData[]
  activeRound: number
}
