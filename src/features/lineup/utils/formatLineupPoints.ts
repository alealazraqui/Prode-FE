export function formatLineupPoints(points: number | null): string {
  if (points == null) return '—'
  return String(points)
}
