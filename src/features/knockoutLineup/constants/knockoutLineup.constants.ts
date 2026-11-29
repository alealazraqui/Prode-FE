import { KnockoutPosition, type KnockoutPosition as KnockoutPositionType } from '../types/knockoutLineup.types'

export const KNOCKOUT_LINEUP_API_ROUTES = {
  KNOCKOUT_PLAYER_PICKS: '/knockout-player-picks',
  KNOCKOUT_PLAYER_PICK_BY_ID: (pickId: string) => `/knockout-player-picks/${pickId}`,
} as const

export const KNOCKOUT_POSITION_ABBREV = {
  delantero: 'DEL',
  mediocampista: 'MED',
  defensor: 'DEF',
} as const

export const KNOCKOUT_LINEUP_MESSAGES = {
  LOAD_ERROR: 'No pudimos cargar tus jugadores de eliminatorias. Intentá de nuevo.',
  SAVE_ERROR: 'No pudimos guardar tu jugador. Intentá de nuevo.',
  UPDATE_ERROR: 'No pudimos actualizar tu jugador. Intentá de nuevo.',
  DELETE_ERROR: 'No pudimos eliminar tu jugador. Intentá de nuevo.',
  SAVE_SUCCESS: 'Jugadores guardados correctamente.',
  BUTTON_LABEL: 'Jugadores',
  SELECT_PLAYERS_CTA: 'Seleccioná tus jugadores',
  DIALOG_TITLE: 'Elección de jugadores',
  DIALOG_DESCRIPTION: 'Elegí tus jugadores para esta ronda eliminatoria.',
  DIALOG_SAVE: 'Guardar',
  DIALOG_CANCEL: 'Cancelar',
  DIALOG_SAVING: 'Guardando jugadores...',
  COLUMN_POSITION: 'Posición',
  COLUMN_MATCH: 'Partido',
  COLUMN_PLAYER: 'Jugador',
  SELECT_POSITION_PLACEHOLDER: 'Seleccioná posición',
  SELECT_MATCH_PLACEHOLDER: 'Seleccioná partido',
  POSITION_DELANTERO: 'Delantero',
  POSITION_MEDIOCAMPISTA: 'Mediocampista',
  POSITION_DEFENSOR: 'Defensor',
  POSITION_ROW_DELANTEROS: 'Delanteros',
  POSITION_ROW_MEDIOCAMPISTAS: 'Mediocampistas',
  POSITION_ROW_DEFENSORES: 'Defensores',
  SLOT_LABEL: 'Jugador {n}',
} as const

export const KNOCKOUT_LINEUP_POSITION_ROW_LABELS: Record<KnockoutPositionType, string> = {
  [KnockoutPosition.Delantero]: KNOCKOUT_LINEUP_MESSAGES.POSITION_ROW_DELANTEROS,
  [KnockoutPosition.Mediocampista]: KNOCKOUT_LINEUP_MESSAGES.POSITION_ROW_MEDIOCAMPISTAS,
  [KnockoutPosition.Defensor]: KNOCKOUT_LINEUP_MESSAGES.POSITION_ROW_DEFENSORES,
}
