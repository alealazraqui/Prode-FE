export function formatRankingDif(rankingDif: number): string {
  if (rankingDif > 0) return `+${rankingDif}`
  if (rankingDif < 0) return `${rankingDif}`
  return '-'
}
