import { describe, expect, it } from 'vitest'

import type { AlterPick, PredictionResponse, StealPick } from '../types/prediction.types'
import {
  buildAliasByUsername,
  buildPredictionPanelItems,
  collectAlterPanelItems,
  collectFailedStealPicks,
  collectStealPanelItems,
  resolveUsernameDisplay,
  sortStealPanelItems,
} from './predictionsPanelSteals'

const stealPick: StealPick = {
  calendarDate: '2026-06-08',
  stealerUsername: 'sebastian.pasarin',
  victimUsername: 'marco.munoz',
  matchId: 'mock-today-finished',
  stolenPoints: 3,
}

const marcoPrediction: PredictionResponse = {
  username: 'marco.munoz',
  alias: 'Marco',
  matchId: 'mock-today-finished',
  homeGoals: 2,
  awayGoals: 1,
  updatedAt: '2026-06-08T12:00:00.000Z',
  pointsCommon: 3,
}

const otherPrediction: PredictionResponse = {
  username: 'bruno.munoz',
  alias: 'Bruno',
  matchId: 'mock-today-finished',
  homeGoals: 1,
  awayGoals: 0,
  updatedAt: '2026-06-08T12:00:00.000Z',
  pointsCommon: 1,
}

const publicAlterPick: AlterPick = {
  calendarDate: '2026-06-08',
  altererUsername: 'sebastian.pasarin',
  victimUsername: 'marco.munoz',
  matchId: 'mock-today-finished',
}

const detailedAlterPick: AlterPick = {
  ...publicAlterPick,
  side: 'home',
  delta: 1,
  predictionOriginal: { homeGoals: 2, awayGoals: 1 },
  predictionEffective: { homeGoals: 3, awayGoals: 1 },
  pointsCommon: 1,
}

const finishedMatchResult = { homeGoals: 2, awayGoals: 1 }

describe('predictionsPanelSteals', () => {
  it('resolves alias from predictions and falls back to username', () => {
    const aliasByUsername = buildAliasByUsername(undefined, [marcoPrediction])

    expect(resolveUsernameDisplay('marco.munoz', aliasByUsername)).toBe('Marco')
    expect(resolveUsernameDisplay('sebastian.pasarin', aliasByUsername)).toBe('sebastian.pasarin')
  })

  it('keeps all predictions including robbed victims', () => {
    const items = buildPredictionPanelItems({
      othersPredictions: [marcoPrediction, otherPrediction],
      myPredictionLabel: 'Mi prode',
    })

    expect(items).toEqual([
      {
        kind: 'prediction',
        prediction: marcoPrediction,
        label: 'Marco',
      },
      {
        kind: 'prediction',
        prediction: otherPrediction,
        label: 'Bruno',
      },
    ])
  })

  it('collects successful steals separately from predictions', () => {
    const steals = collectStealPanelItems({
      stealPicks: [stealPick],
      allPredictions: [marcoPrediction, otherPrediction],
      showPoints: true,
      showStealDetails: true,
    })

    expect(steals).toEqual([
      { kind: 'steal', stealPick, victimPrediction: marcoPrediction },
    ])
  })

  it('collects pending steals after kickoff without points', () => {
    const pendingStealPick: StealPick = { ...stealPick, stolenPoints: 0 }

    expect(
      collectStealPanelItems({
        stealPicks: [pendingStealPick],
        allPredictions: [marcoPrediction],
        showPoints: false,
        showStealDetails: true,
      }),
    ).toEqual([{ kind: 'steal', stealPick: pendingStealPick, victimPrediction: marcoPrediction }])
  })

  it('returns no steals when details are hidden', () => {
    expect(
      collectStealPanelItems({
        stealPicks: [stealPick],
        allPredictions: [marcoPrediction],
        showPoints: true,
        showStealDetails: false,
      }),
    ).toEqual([])
  })

  it('sorts steals by stolen points descending', () => {
    const aliasByUsername = buildAliasByUsername(undefined, [marcoPrediction, otherPrediction])
    const lowSteal: StealPick = { ...stealPick, stealerUsername: 'bruno.munoz', stolenPoints: 1 }
    const sorted = sortStealPanelItems(
      [
        { kind: 'steal', stealPick: lowSteal, victimPrediction: marcoPrediction },
        { kind: 'steal', stealPick, victimPrediction: marcoPrediction },
      ],
      aliasByUsername,
    )

    expect(sorted[0]?.stealPick.stolenPoints).toBe(3)
    expect(sorted[1]?.stealPick.stolenPoints).toBe(1)
  })

  it('collects failed steals when match is finished', () => {
    const failedStealPick: StealPick = { ...stealPick, stolenPoints: 0 }

    expect(collectFailedStealPicks([failedStealPick], [marcoPrediction], true)).toEqual([
      {
        kind: 'failed-steal',
        stealPick: failedStealPick,
        victimPrediction: marcoPrediction,
      },
    ])

    expect(
      collectStealPanelItems({
        stealPicks: [failedStealPick],
        allPredictions: [marcoPrediction],
        showPoints: true,
        showStealDetails: true,
      }),
    ).toEqual([
      {
        kind: 'failed-steal',
        stealPick: failedStealPick,
        victimPrediction: marcoPrediction,
      },
    ])
  })

  it('collects a public alter row without requiring side, delta or effective score', () => {
    expect(
      collectAlterPanelItems({
        alterPicks: [publicAlterPick],
        allPredictions: [marcoPrediction, otherPrediction],
      }),
    ).toEqual([
      {
        kind: 'alter-public',
        alterPick: publicAlterPick,
        victimPrediction: marcoPrediction,
      },
    ])
  })

  it('collects a detailed alter row when the alteration changes points', () => {
    expect(
      collectAlterPanelItems({
        alterPicks: [detailedAlterPick],
        allPredictions: [marcoPrediction, otherPrediction],
        matchResult: finishedMatchResult,
      }),
    ).toEqual([
      {
        kind: 'alter-detail',
        alterPick: detailedAlterPick,
        victimPrediction: marcoPrediction,
        outcome: 'destruction',
      },
    ])
  })

  it('shows an unchanged alter row when the alteration does not change points', () => {
    const unchangedAlterPick: AlterPick = {
      ...detailedAlterPick,
      predictionOriginal: { homeGoals: 3, awayGoals: 2 },
      predictionEffective: { homeGoals: 4, awayGoals: 2 },
      pointsCommon: 1,
    }

    expect(
      collectAlterPanelItems({
        alterPicks: [unchangedAlterPick],
        allPredictions: [marcoPrediction],
        matchResult: { homeGoals: 5, awayGoals: 0 },
      }),
    ).toEqual([
      {
        kind: 'alter-detail',
        alterPick: unchangedAlterPick,
        victimPrediction: marcoPrediction,
        outcome: 'unchanged',
      },
    ])
  })

  it('falls back to a public alter row when detail fields are incomplete', () => {
    const incompleteAlterPick: AlterPick = {
      ...publicAlterPick,
      side: 'away',
      delta: -1,
    }

    expect(
      collectAlterPanelItems({
        alterPicks: [incompleteAlterPick],
        allPredictions: [marcoPrediction],
      }),
    ).toEqual([
      {
        kind: 'alter-public',
        alterPick: incompleteAlterPick,
        victimPrediction: marcoPrediction,
      },
    ])
  })

  it('keeps alter details hidden when the panel is not showing final points', () => {
    expect(
      collectAlterPanelItems({
        alterPicks: [detailedAlterPick],
        allPredictions: [marcoPrediction],
        showAlterDetails: false,
      }),
    ).toEqual([
      {
        kind: 'alter-public',
        alterPick: detailedAlterPick,
        victimPrediction: marcoPrediction,
      },
    ])
  })

  it('sorts my prediction by total score instead of pinning it first', () => {
    const myPrediction: PredictionResponse = {
      ...otherPrediction,
      username: 'me',
      alias: 'Me',
      pointsCommon: 1,
    }
    const knockoutPickPointsByUsername = new Map([['bruno.munoz', 1]])

    const items = buildPredictionPanelItems({
      myPrediction,
      othersPredictions: [marcoPrediction, otherPrediction],
      myPredictionLabel: 'Mi prode',
      knockoutPickPointsByUsername,
    })

    expect(items.map((item) => item.kind === 'prediction' && item.label)).toEqual([
      'Marco',
      'Bruno',
      'Mi prode',
    ])
  })

  it('keeps alter rows in API order before prediction rows', () => {
    const predictionItems = buildPredictionPanelItems({
      othersPredictions: [marcoPrediction, otherPrediction],
      myPredictionLabel: 'Mi prode',
    })
    const alterItems = collectAlterPanelItems({
      alterPicks: [publicAlterPick, detailedAlterPick],
      allPredictions: [marcoPrediction, otherPrediction],
      matchResult: finishedMatchResult,
    })

    expect([...alterItems, ...predictionItems].map((item) => item.kind)).toEqual([
      'alter-public',
      'alter-detail',
      'prediction',
      'prediction',
    ])
  })
})
