export const LINEUP_API_ROUTES = {
  LINEUP_PICKS: '/lineup-picks',
} as const

export const LINEUP_MESSAGES = {
  LOAD_ERROR: 'No pudimos cargar los picks de alineación. Intentá de nuevo.',
  SAVE_SUCCESS: 'Picks de alineación guardados correctamente.',
  SAVE_ERROR: 'No pudimos guardar tus picks de alineación. Intentá de nuevo.',
  PICKS_BUTTON_LABEL: 'Cargar o editar picks',
  DIALOG_TITLE: 'Elección de jugadores',
  DIALOG_DESCRIPTION: 'Elegí un defensor, mediocampista y delantero para este día.',
  DIALOG_SAVE: 'Guardar',
  DIALOG_CANCEL: 'Cancelar',
  DAY_RESULTS_TITLE: 'Resultado prediccion jugadores',
  PLAYERS_SECTION_SUBTITLE_ONE: '1 jugador',
  PLAYERS_SECTION_SUBTITLE: '{count} jugadores',
  PLACEHOLDER_TITLE: 'Elección de jugadores',
  PLACEHOLDER_HINT: 'Podés cargar o editar tus picks antes del primer partido del día.',
  TABLE_ARIA_LABEL: 'Picks de alineación del día',
  COLUMN_PLAYER: 'Jugador',
  COLUMN_DEFENSOR: 'Defensor',
  COLUMN_MEDIOCAMPISTA: 'Mediocampista',
  COLUMN_DELANTERO: 'Delantero',
  COLUMN_POINTS: 'Puntaje',
  YOU_BADGE: '(vos)',
} as const
