export const FixedUser = {
  AlejandroAlazraqui: 'alejandro.alazraqui',
  BrunoMunoz: 'bruno.munoz',
  MarcoMunoz: 'marco.munoz',
  AgustinMartinez: 'agustin.martinez',
  FrancoDicarlo: 'franco.dicarlo',
  NicolasSanchez: 'nicolas.sanchez',
  SimbadPeralta: 'simbad.peralta',
  SebastianPasarin: 'sebastian.pasarin',
  JulianBorgo: 'julian.borgo',
  ThomasColagiovanni: 'thomas.colagiovanni',
  DanielGolluscio: 'daniel.golluscio',
} as const

export type FixedUser = (typeof FixedUser)[keyof typeof FixedUser]

export const UserShield = {
  River: 'River',
  Boca: 'Boca',
  Quilmes: 'Quilmes',
  Ferro: 'Ferro',
} as const

export type UserShield = (typeof UserShield)[keyof typeof UserShield]

export const FIXED_USER_SHIELD_MAP: Record<FixedUser, UserShield> = {
  [FixedUser.AlejandroAlazraqui]: UserShield.River,
  [FixedUser.BrunoMunoz]: UserShield.River,
  [FixedUser.MarcoMunoz]: UserShield.River,
  [FixedUser.AgustinMartinez]: UserShield.River,
  [FixedUser.FrancoDicarlo]: UserShield.Boca,
  [FixedUser.NicolasSanchez]: UserShield.Boca,
  [FixedUser.SimbadPeralta]: UserShield.Boca,
  [FixedUser.SebastianPasarin]: UserShield.Boca,
  [FixedUser.JulianBorgo]: UserShield.Boca,
  [FixedUser.ThomasColagiovanni]: UserShield.Quilmes,
  [FixedUser.DanielGolluscio]: UserShield.Ferro,
}

const FIXED_USER_VALUES = new Set<string>(Object.values(FixedUser))

export function isFixedUser(username: string): username is FixedUser {
  return FIXED_USER_VALUES.has(username)
}
