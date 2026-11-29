export const RANKING_EFFECT_DURATION_MS = 5000
export const RANKING_EFFECT_FADE_MS = 800
export const FALLING_PARTICLE_COUNT_DEFAULT = 58

export type FallingEmojiEffectConfig = {
  type: 'falling-emoji'
  emojis?: readonly string[]
  images?: readonly string[]
  particleCount?: number
}

export type FireworksEffectConfig = {
  type: 'fireworks'
}

export type RankingPositionEffectConfig = FallingEmojiEffectConfig | FireworksEffectConfig

export const RANKING_POSITION_EFFECTS: Partial<Record<number, RankingPositionEffectConfig>> = {
  1: { type: 'fireworks' },
}
