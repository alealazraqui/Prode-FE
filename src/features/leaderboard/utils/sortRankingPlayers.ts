import type { RankingPlayer } from '../types/leaderboard.types'

function shuffleInPlace<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const current = items[index]!
    items[index] = items[swapIndex]!
    items[swapIndex] = current
  }

  return items
}

export function sortRankingPlayers(players: RankingPlayer[]): RankingPlayer[] {
  const byPosition = new Map<number, RankingPlayer[]>()

  for (const player of players) {
    const group = byPosition.get(player.rankingPosition) ?? []
    group.push(player)
    byPosition.set(player.rankingPosition, group)
  }

  return [...byPosition.entries()]
    .sort(([leftPosition], [rightPosition]) => leftPosition - rightPosition)
    .flatMap(([, group]) => shuffleInPlace([...group]))
}
