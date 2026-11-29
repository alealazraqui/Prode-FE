import { afterEach, describe, expect, it, vi } from 'vitest'

import type { RankingPlayer } from '../types/leaderboard.types'
import { sortRankingPlayers } from './sortRankingPlayers'

function buildPlayer(
  username: string,
  alias: string,
  rankingPosition: number,
  score: number,
): RankingPlayer {
  return { username, alias, rankingPosition, score, rankingDif: 0 }
}

describe('sortRankingPlayers', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sorts by rankingPosition ascending', () => {
    const players = [
      buildPlayer('b', 'B', 2, 10),
      buildPlayer('a', 'A', 1, 20),
      buildPlayer('c', 'C', 3, 5),
    ]

    const result = sortRankingPlayers(players)

    expect(result.map((player) => player.rankingPosition)).toEqual([1, 2, 3])
  })

  it('shuffles players with the same rankingPosition instead of sorting by alias', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)

    const players = [
      buildPlayer('z', 'Zeta', 2, 10),
      buildPlayer('a', 'Alpha', 2, 10),
    ]

    const result = sortRankingPlayers(players)

    expect(result.map((player) => player.alias)).toEqual(['Zeta', 'Alpha'])
  })
})
