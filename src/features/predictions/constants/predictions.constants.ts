export const PREDICTIONS_API_ROUTES = {
  PREDICTIONS: '/predictions',
} as const

export const PREDICTIONS_MESSAGES = {
  LOAD_ERROR: 'No pudimos cargar las predicciones. Intentá de nuevo.',
  SAVE_SUCCESS: 'Predicciones guardadas correctamente.',
  SAVE_ERROR: 'No pudimos guardar las predicciones. Intentá de nuevo.',
  PANEL_TITLE: 'Predicciones del partido',
  MY_PREDICTION_LABEL: 'Mi prode',
  VIEW_PREDICTIONS: 'Ver prodes',
  ALTER_ORIGINAL_LABEL: 'Original',
  ALTER_EFFECTIVE_LABEL: 'Efectiva',
  SECOND_ROUND_MATCH_TIME_LABEL: 'Tiempo de definición',
  SECOND_ROUND_TR: 'TR',
  SECOND_ROUND_TE: 'TE',
  SECOND_ROUND_PENALES: 'Penales',
  SECOND_ROUND_PENALTY_WINNER_LABEL: 'Ganador en penales',
  SECOND_ROUND_PENALTY_HOME: 'Local',
  SECOND_ROUND_PENALTY_AWAY: 'Visitante',
  SECOND_ROUND_TIE_ERROR:
    'En tiempo regular o extra el resultado debe tener un ganador. No puede ser empate.',
  SECOND_ROUND_PENALTY_WINNER_REQUIRED: 'Seleccioná quién gana en penales.',
} as const

export function formatStealLine(stealerDisplay: string, victimDisplay: string): string {
  return `${stealerDisplay} le robó los puntos del partido a ${victimDisplay}.`
}

export function formatFailedStealLine(stealerDisplay: string, victimDisplay: string): string {
  return `El robo de ${stealerDisplay} no sumó puntos. ${victimDisplay} no perdió nada.`
}

export function formatAlterPublicLine(altererDisplay: string, victimDisplay: string): string {
  return `${altererDisplay} alteró el partido de ${victimDisplay}.`
}

export function formatAlterUnchangedLine(altererDisplay: string, victimDisplay: string): string {
  return `${altererDisplay} alteró el resultado de ${victimDisplay}, sin cambio de puntos.`
}

export function formatAlterDetailLine(
  altererDisplay: string,
  victimDisplay: string,
  outcome: 'destruction' | 'punishment',
): string {
  if (outcome === 'punishment') {
    return `${altererDisplay} alteró el partido y ${victimDisplay} sumó más puntos.`
  }

  return `${altererDisplay} alteró el partido y ${victimDisplay} sumó menos puntos.`
}
