export const AlterScoreSide = {
  Home: 'home',
  Away: 'away',
} as const

export type AlterScoreSide = (typeof AlterScoreSide)[keyof typeof AlterScoreSide]

export const AlterDelta = {
  Increment: 1,
  Decrement: -1,
} as const

export type AlterDelta = (typeof AlterDelta)[keyof typeof AlterDelta]

export type AlterContext = {
  currentUserCanAlter: boolean
  blockedUsernames: string[]
}

export type CreateAlterPickRequest = {
  calendarDate: string
  matchId: string
  victimUsername: string
  side: AlterScoreSide
  delta: AlterDelta
}

export type AlterPick = CreateAlterPickRequest

export type AlterMatchActionConfig = {
  isAvailable: boolean
  eligibleUsers: string[]
  currentPick?: AlterPick
  matchId: string
  calendarDate: string
}
