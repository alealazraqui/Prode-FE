export type LineupPick = {
  eventDay: string
  username: string
  alias: string
  defensor: string
  mediocampista: string
  delantero: string
  points: number | null
}

export type GetLineupPicksResponse = {
  allPastPicks: LineupPick[]
  myFuturePicks: LineupPick[]
}

export type SaveLineupPickRequest = {
  eventDay: string
  defensor: string
  mediocampista: string
  delantero: string
}

export type LineupPickFormValues = Pick<SaveLineupPickRequest, 'defensor' | 'mediocampista' | 'delantero'>
