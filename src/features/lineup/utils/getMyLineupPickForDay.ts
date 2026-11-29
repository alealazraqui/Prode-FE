import type { GetLineupPicksResponse, LineupPickFormValues } from '../types/lineup.types'

export function getMyLineupPickForDay(
  lineupPicks: GetLineupPicksResponse,
  eventDay: string,
): LineupPickFormValues | undefined {
  const pick = lineupPicks.myFuturePicks.find((item) => item.eventDay === eventDay)
  if (pick == null) return undefined

  return {
    defensor: pick.defensor,
    mediocampista: pick.mediocampista,
    delantero: pick.delantero,
  }
}
