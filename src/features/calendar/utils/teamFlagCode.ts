/**
 * Códigos de equipo del seed/BE (FIFA 3-letter) → slug de flagcdn (ISO 3166-1 alpha-2 o variantes UK).
 * @see prode-sam/scripts/seed-matches/matches.csv
 */
export const TEAM_CODE_TO_FLAG_CDN = {
  ALG: 'dz',
  ARG: 'ar',
  AUS: 'au',
  AUT: 'at',
  BEL: 'be',
  BIH: 'ba',
  BRA: 'br',
  CAN: 'ca',
  CIV: 'ci',
  COD: 'cd',
  COL: 'co',
  CPV: 'cv',
  CRO: 'hr',
  CZE: 'cz',
  CUW: 'cw',
  ECU: 'ec',
  EGY: 'eg',
  ENG: 'gb-eng',
  ESP: 'es',
  FRA: 'fr',
  GER: 'de',
  GHA: 'gh',
  HAI: 'ht',
  IRQ: 'iq',
  IRN: 'ir',
  JOR: 'jo',
  JPN: 'jp',
  KOR: 'kr',
  KSA: 'sa',
  MAR: 'ma',
  MEX: 'mx',
  NED: 'nl',
  NOR: 'no',
  NZL: 'nz',
  PAN: 'pa',
  PAR: 'py',
  POR: 'pt',
  QAT: 'qa',
  RSA: 'za',
  SCO: 'gb-sct',
  SEN: 'sn',
  SUI: 'ch',
  SWE: 'se',
  TUN: 'tn',
  TUR: 'tr',
  USA: 'us',
  URU: 'uy',
  UZB: 'uz',
} as const

export type TeamCode = keyof typeof TEAM_CODE_TO_FLAG_CDN

export function resolveTeamFlagCode(code: string | null): string | null {
  if (!code) return null

  const normalized = code.trim().toUpperCase()

  if (normalized.length === 2) {
    return normalized.toLowerCase()
  }

  const mapped = TEAM_CODE_TO_FLAG_CDN[normalized as TeamCode]
  return mapped ?? null
}
