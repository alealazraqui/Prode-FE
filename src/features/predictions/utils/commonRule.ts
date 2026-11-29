type ResultSign = 'H' | 'A' | 'D'

function getResultSign(homeGoals: number, awayGoals: number): ResultSign {
  if (homeGoals > awayGoals) return 'H'
  if (homeGoals < awayGoals) return 'A'
  return 'D'
}

export function calculateCommonPoints(
  predictionHomeGoals: number,
  predictionAwayGoals: number,
  matchHomeGoals: number,
  matchAwayGoals: number,
): number {
  if (
    predictionHomeGoals === matchHomeGoals &&
    predictionAwayGoals === matchAwayGoals
  ) {
    return 3
  }

  const matchSign = getResultSign(matchHomeGoals, matchAwayGoals)
  const predictionSign = getResultSign(predictionHomeGoals, predictionAwayGoals)

  if (matchSign === predictionSign) {
    return 1
  }

  return 0
}
