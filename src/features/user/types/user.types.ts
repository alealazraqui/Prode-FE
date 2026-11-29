export type CurrentUser = {
  username: string
  alias: string
  score: number
  rankingPosition: number
}

export type UpdateCurrentUserPayload = {
  alias?: string
  password?: string
}
