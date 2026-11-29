import type { GetLineupPicksResponse, LineupPick } from '../types/lineup.types'
import { LineupSectionView, type LineupSectionView as LineupSectionViewType } from './resolveLineupSectionView'

export function getLineupPicksForDay(
  lineupPicks: GetLineupPicksResponse,
  selectedDay: string,
  view: LineupSectionViewType,
): LineupPick[] {
  if (view !== LineupSectionView.Table) {
    return []
  }

  return lineupPicks.allPastPicks.filter((pick) => pick.eventDay === selectedDay)
}
