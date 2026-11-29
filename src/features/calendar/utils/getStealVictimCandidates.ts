export function getStealVictimCandidates(
  allUsers: string[],
  blockedUsernames: string[],
  currentUsername: string,
  currentPickUsername?: string,
): string[] {
  const blockedSet = new Set(blockedUsernames)

  return allUsers.filter(
    (username) =>
      username !== currentUsername &&
      (!blockedSet.has(username) || username === currentPickUsername),
  )
}
