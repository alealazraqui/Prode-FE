export function isPostKickoff(kickoffAt: string, now = new Date()): boolean {
  return new Date(kickoffAt).getTime() <= now.getTime()
}
