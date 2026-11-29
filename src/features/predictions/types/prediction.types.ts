export type PredictionResponse = {
  username: string
  alias: string
  matchId: string
  homeGoals: number
  awayGoals: number
  updatedAt: string
  pointsCommon: number | null
  matchTime?: MatchTime | null
  penaltyWinner?: PenaltyWinner | null
}
export type StealPick = {
  calendarDate: string
  stealerUsername: string
  victimUsername: string
  matchId: string
  stolenPoints: number
}

export type AlterScoreSide = 'home' | 'away'

export type AlterDelta = 1 | -1

type AlterPickBase = {
  calendarDate: string
  altererUsername: string
  victimUsername: string
  matchId: string
}

export type AlterPickPredictionGoals = {
  homeGoals: number
  awayGoals: number
}

export type MyAlterPick = AlterPickBase & {
  side: AlterScoreSide
  delta: AlterDelta
}

export type AlterPick = AlterPickBase & {
  side?: AlterScoreSide
  delta?: AlterDelta
  predictionOriginal?: AlterPickPredictionGoals
  predictionEffective?: AlterPickPredictionGoals
  pointsCommon?: number | null
}

export type GetPredictionsResponse = {
  myPredictions: PredictionResponse[]
  allPredictions: PredictionResponse[]
  myStealPick: StealPick | null
  allStealPicks: StealPick[]
  activeStealMatchIds: string[]
  myAlterPick: MyAlterPick | null
  allAlterPicks: AlterPick[]
}

export const MatchTime = {
  TR: 'TR',
  TE: 'TE',
  Penales: 'Penales',
} as const

export type MatchTime = (typeof MatchTime)[keyof typeof MatchTime]

export const PenaltyWinner = {
  Home: 'home',
  Away: 'away',
} as const

export type PenaltyWinner = (typeof PenaltyWinner)[keyof typeof PenaltyWinner]

export type SavePredictionItem = {
  matchId: string
  homeGoals: number
  awayGoals: number
  matchTime?: MatchTime
  penaltyWinner?: PenaltyWinner
}

export type SavePredictionsRequest = SavePredictionItem[]
