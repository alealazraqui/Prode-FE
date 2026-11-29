import type { AlterContext, AlterMatchActionConfig, AlterPick } from '../types/alter.types'
import type { Match } from '../types/match.types'
import { getAlterVictimCandidates } from './getAlterVictimCandidates'
import { isMatchEditable } from './matchDisplayUtils'

type ResolveAlterActionInput = {
  match: Match
  alterContext?: AlterContext
  alterAllUsers?: string[]
  calendarDate?: string
  todayDate?: string
  myAlterPick?: AlterPick | null
  currentUsername: string
}

export function resolveAlterAction({
  match,
  alterContext,
  alterAllUsers,
  calendarDate,
  todayDate,
  myAlterPick,
  currentUsername,
}: ResolveAlterActionInput): AlterMatchActionConfig | undefined {
  if (
    alterContext?.currentUserCanAlter !== true ||
    alterAllUsers == null ||
    calendarDate == null ||
    calendarDate !== todayDate
  ) {
    return undefined
  }

  const currentPick = myAlterPick?.matchId === match.matchId ? myAlterPick : undefined

  if (myAlterPick != null && myAlterPick.matchId !== match.matchId) {
    return undefined
  }

  const isAvailable = isMatchEditable(match)

  if (!isAvailable && currentPick == null) {
    return undefined
  }

  const action: AlterMatchActionConfig = {
    isAvailable,
    eligibleUsers: getAlterVictimCandidates(
      alterAllUsers,
      alterContext.blockedUsernames,
      currentUsername,
      currentPick?.victimUsername,
    ),
    matchId: match.matchId,
    calendarDate,
  }

  if (currentPick != null) {
    action.currentPick = currentPick
  }

  return action
}
