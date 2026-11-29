export const KnockoutPosition = {
  Delantero: 'delantero',
  Mediocampista: 'mediocampista',
  Defensor: 'defensor',
} as const

export type KnockoutPosition = (typeof KnockoutPosition)[keyof typeof KnockoutPosition]

export type KnockoutPlayerPick = {
  pickId: string
  username: string
  alias: string
  round: number
  position: KnockoutPosition
  matchId: string
  kickoffAt: string
  playerName: string
  points: number | null
}

export type GetKnockoutPlayerPicksResponse = {
  myPicks: KnockoutPlayerPick[]
  allStartedPicks: KnockoutPlayerPick[]
}

export type SaveKnockoutPlayerPickRequest = {
  round: number
  position: KnockoutPosition
  matchId: string
  playerName: string
}

export type UpdateKnockoutPlayerPickRequest = {
  position: KnockoutPosition
  matchId: string
  playerName: string
}

export const KNOCKOUT_LINEUP_QUOTA = {
  2: 3,
  3: 2,
  4: 1,
  5: 1,
  6: 1,
  7: 1,
} as const

export type KnockoutLineupQuotaRound = keyof typeof KNOCKOUT_LINEUP_QUOTA
