import bocaShield from '@/assets/home/boca_96.webp'
import ferroShield from '@/assets/home/ferro_96.webp'
import quilmesShield from '@/assets/home/quilmes_96.webp'
import riverShield from '@/assets/home/river_96.webp'

import {
  FIXED_USER_SHIELD_MAP,
  isFixedUser,
  UserShield,
} from '@/features/user/constants/fixedUsers'

const SHIELD_SRC_MAP = {
  [UserShield.River]: riverShield,
  [UserShield.Boca]: bocaShield,
  [UserShield.Quilmes]: quilmesShield,
  [UserShield.Ferro]: ferroShield,
} as const

export type UserAvatar =
  | { type: 'shield'; src: string }
  | { type: 'initial'; letter: string }

export function getUserAvatar(username: string, alias: string): UserAvatar {
  if (isFixedUser(username)) {
    const shield = FIXED_USER_SHIELD_MAP[username]
    return { type: 'shield', src: SHIELD_SRC_MAP[shield] }
  }

  const letter = (alias?.[0] ?? username?.[0] ?? '?').toUpperCase()
  return { type: 'initial', letter }
}
