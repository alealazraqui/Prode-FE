import type { AlterPick, PredictionResponse, StealPick } from '../types/prediction.types'
import { sortPredictionsByPointsAndAlias } from './sortPredictionsByPointsAndAlias'
import { type AlterMatchResult, type AlterOutcome, resolveAlterOutcome } from './resolveAlterOutcome'

export type PanelListItem =
  | { kind: 'prediction'; prediction: PredictionResponse; label: string; isMine?: boolean }
  | { kind: 'steal'; stealPick: StealPick; victimPrediction?: PredictionResponse }
  | { kind: 'failed-steal'; stealPick: StealPick; victimPrediction?: PredictionResponse }
  | { kind: 'alter-public'; alterPick: AlterPick; victimPrediction?: PredictionResponse }
  | {
      kind: 'alter-detail'
      alterPick: AlterPick
      victimPrediction: PredictionResponse
      outcome: AlterOutcome
    }

type StealPanelItem = Extract<PanelListItem, { kind: 'steal' } | { kind: 'failed-steal' }>
type AlterPanelItem = Extract<PanelListItem, { kind: 'alter-public' } | { kind: 'alter-detail' }>

export function buildAliasByUsername(
  myPrediction: PredictionResponse | undefined,
  othersPredictions: PredictionResponse[],
): Map<string, string> {
  const aliasByUsername = new Map<string, string>()

  for (const prediction of othersPredictions) {
    aliasByUsername.set(prediction.username, prediction.alias)
  }

  if (myPrediction != null) {
    aliasByUsername.set(myPrediction.username, myPrediction.alias)
  }

  return aliasByUsername
}

export function resolveUsernameDisplay(
  username: string,
  aliasByUsername: Map<string, string>,
): string {
  return aliasByUsername.get(username) ?? username
}

export function buildPredictionPanelItems(input: {
  myPrediction?: PredictionResponse
  othersPredictions: PredictionResponse[]
  myPredictionLabel: string
  knockoutPickPointsByUsername?: Map<string, number>
}): PanelListItem[] {
  const allPredictions = [
    ...input.othersPredictions,
    ...(input.myPrediction != null ? [input.myPrediction] : []),
  ]

  return sortPredictionsByPointsAndAlias(allPredictions, input.knockoutPickPointsByUsername).map(
    (prediction) => {
      const isMine =
        input.myPrediction != null && prediction.username === input.myPrediction.username

      return {
        kind: 'prediction' as const,
        prediction,
        label: isMine ? input.myPredictionLabel : prediction.alias,
        ...(isMine ? { isMine: true } : {}),
      }
    },
  )
}

export function collectFailedStealPicks(
  stealPicks: StealPick[],
  allPredictions: PredictionResponse[],
  showPoints: boolean,
): StealPanelItem[] {
  if (!showPoints) return []

  const predictionByUsername = new Map(
    allPredictions.map((prediction) => [prediction.username, prediction]),
  )

  return stealPicks
    .filter((stealPick) => stealPick.stolenPoints <= 0)
    .map((stealPick) => ({
      kind: 'failed-steal' as const,
      stealPick,
      victimPrediction: predictionByUsername.get(stealPick.victimUsername),
    }))
}

export function collectStealPanelItems(input: {
  stealPicks: StealPick[]
  allPredictions: PredictionResponse[]
  showPoints: boolean
  showStealDetails: boolean
}): StealPanelItem[] {
  if (!input.showStealDetails) return []

  const predictionByUsername = new Map(
    input.allPredictions.map((prediction) => [prediction.username, prediction]),
  )

  const items: StealPanelItem[] = []

  for (const stealPick of input.stealPicks) {
    if (input.showPoints && stealPick.stolenPoints <= 0) continue

    items.push({
      kind: 'steal',
      stealPick,
      victimPrediction: predictionByUsername.get(stealPick.victimUsername),
    })
  }

  items.push(...collectFailedStealPicks(input.stealPicks, input.allPredictions, input.showPoints))

  return items
}

export function hasAlterDetails(alterPick: AlterPick): boolean {
  return (
    alterPick.predictionOriginal != null &&
    alterPick.predictionEffective != null &&
    alterPick.pointsCommon != null
  )
}

export function collectAlterPanelItems(input: {
  alterPicks: AlterPick[]
  allPredictions: PredictionResponse[]
  showAlterDetails?: boolean
  matchResult?: AlterMatchResult
}): AlterPanelItem[] {
  const predictionByUsername = new Map(
    input.allPredictions.map((prediction) => [prediction.username, prediction]),
  )

  return input.alterPicks.map((alterPick) => {
    const victimPrediction = predictionByUsername.get(alterPick.victimUsername)
    const outcome = resolveAlterOutcome(alterPick, input.matchResult)

    if (input.showAlterDetails !== false && victimPrediction != null && outcome != null) {
      return {
        kind: 'alter-detail',
        alterPick,
        victimPrediction,
        outcome,
      }
    }

    return {
      kind: 'alter-public',
      alterPick,
      victimPrediction,
    }
  })
}

export function sortStealPanelItems(
  items: StealPanelItem[],
  aliasByUsername: Map<string, string>,
): StealPanelItem[] {
  return [...items].sort((a, b) => {
    const pointsA = a.kind === 'steal' ? a.stealPick.stolenPoints : 0
    const pointsB = b.kind === 'steal' ? b.stealPick.stolenPoints : 0

    if (pointsA !== pointsB) {
      return pointsB - pointsA
    }

    const labelA = resolveUsernameDisplay(a.stealPick.stealerUsername, aliasByUsername)
    const labelB = resolveUsernameDisplay(b.stealPick.stealerUsername, aliasByUsername)

    return labelA.localeCompare(labelB, 'es', { sensitivity: 'base' })
  })
}
