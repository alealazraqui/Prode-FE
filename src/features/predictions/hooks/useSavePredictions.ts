import { useMutation, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/shared/lib/toast'
import { BLOCKING_LOADER_QUERY_META } from '@/shared/query/queryMeta'

import { PREDICTIONS_MESSAGES } from '../constants/predictions.constants'
import { predictionsService } from '../services/predictionsService'
import {
  MatchTime,
  type GetPredictionsResponse,
  type PredictionResponse,
  type SavePredictionItem,
  type SavePredictionsRequest,
} from '../types/prediction.types'
import { PREDICTIONS_QUERY_KEY } from './usePredictions'

function applySavedPrediction(
  prediction: PredictionResponse,
  saved: SavePredictionItem,
): PredictionResponse {
  const next: PredictionResponse = {
    ...prediction,
    homeGoals: saved.homeGoals,
    awayGoals: saved.awayGoals,
  }

  if (saved.matchTime != null) {
    next.matchTime = saved.matchTime
    next.penaltyWinner =
      saved.matchTime === MatchTime.Penales ? (saved.penaltyWinner ?? null) : null
  }

  return next
}

function applySavedPredictionsToCache(
  current: GetPredictionsResponse | undefined,
  body: SavePredictionsRequest,
): GetPredictionsResponse | undefined {
  if (current == null) return current

  const savedByMatchId = new Map(body.map((item) => [item.matchId, item]))
  const updatedMyPredictions = current.myPredictions.map((prediction) => {
    const saved = savedByMatchId.get(prediction.matchId)
    return saved != null ? applySavedPrediction(prediction, saved) : prediction
  })
  const updatedUsernamesByMatchId = new Map(
    updatedMyPredictions.map((prediction) => [prediction.matchId, prediction.username]),
  )

  return {
    ...current,
    myPredictions: updatedMyPredictions,
    allPredictions: current.allPredictions.map((prediction) => {
      const saved = savedByMatchId.get(prediction.matchId)
      const updatedUsername = updatedUsernamesByMatchId.get(prediction.matchId)
      return saved != null && prediction.username === updatedUsername
        ? applySavedPrediction(prediction, saved)
        : prediction
    }),
  }
}

export function useSavePredictions() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SavePredictionsRequest) => predictionsService.savePredictions(body),
    onMutate: async (body) => {
      await queryClient.cancelQueries({ queryKey: PREDICTIONS_QUERY_KEY })
      const previousPredictions =
        queryClient.getQueryData<GetPredictionsResponse>(PREDICTIONS_QUERY_KEY)

      queryClient.setQueryData<GetPredictionsResponse>(PREDICTIONS_QUERY_KEY, (current) =>
        applySavedPredictionsToCache(current, body),
      )

      return { previousPredictions }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PREDICTIONS_QUERY_KEY })
      toast.success(PREDICTIONS_MESSAGES.SAVE_SUCCESS)
    },
    onError: (error: Error, _body, context) => {
      if (context?.previousPredictions != null) {
        queryClient.setQueryData(PREDICTIONS_QUERY_KEY, context.previousPredictions)
      }
      toast.error(error.message)
    },
    meta: BLOCKING_LOADER_QUERY_META,
  })
}
