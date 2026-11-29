import { MatchRound } from '@/features/calendar/types/match.types'

export const KNOCKOUT_API_ROUTES = {
  MATCHES: '/matches',
} as const

export const KNOCKOUT_ROUND_LABELS: Record<number, string> = {
  [MatchRound.RoundOf32]: '16avos',
  [MatchRound.RoundOf16]: '8vos',
  [MatchRound.QuarterFinal]: 'Cuartos',
  [MatchRound.SemiFinal]: 'Semis',
  [MatchRound.ThirdPlace]: 'Ronda Final',
  [MatchRound.Final]: 'Ronda Final',
}

export const KNOCKOUT_LABELS = {
  PAGE_TITLE: 'Eliminatorias',
} as const

export const KNOCKOUT_MESSAGES = {
  LOAD_ERROR: 'No pudimos cargar las eliminatorias. Intentá de nuevo.',
  EMPTY: 'No hay partidos para esta ronda.',
} as const
