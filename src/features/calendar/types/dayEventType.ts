/** Tipos de evento de calendario — mismos valores que prode-sam (`DayEventType` enum). */
export const DayEventType = {
  Comun: 'comun',
  Robo: 'robo',
  Jugadores: 'jugadores',
} as const

export type DayEventType = (typeof DayEventType)[keyof typeof DayEventType]
