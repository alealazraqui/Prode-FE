import { cn } from '@/shared/lib/utils'

import { LINEUP_MESSAGES } from '../constants/lineup.constants'
import type { LineupPick } from '../types/lineup.types'
import { formatLineupPoints } from '../utils/formatLineupPoints'

type LineupPicksTableProps = {
  picks: LineupPick[]
  showPoints: boolean
  highlightUsername?: string
}

export function LineupPicksTable({
  picks,
  showPoints,
  highlightUsername,
}: LineupPicksTableProps) {
  if (picks.length === 0) {
    return null
  }

  const sortedPicks = [...picks].sort((a, b) =>
    a.alias.localeCompare(b.alias, 'es', { sensitivity: 'base' }),
  )

  return (
    <div className="overflow-hidden rounded-xl border border-white/12 bg-[rgba(10,10,10,0.82)] backdrop-blur-lg">
      <div className="overflow-x-auto">
        <table
          className="w-full min-w-[480px] text-left"
          aria-label={LINEUP_MESSAGES.TABLE_ARIA_LABEL}
        >
          <thead>
            <tr
              className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:text-sm"
              style={{
                background: 'linear-gradient(90deg, rgba(34,197,94,0.1) 0%, transparent 100%)',
              }}
            >
              <th className="px-4 py-3">{LINEUP_MESSAGES.COLUMN_PLAYER}</th>
              <th className="px-4 py-3">{LINEUP_MESSAGES.COLUMN_DEFENSOR}</th>
              <th className="px-4 py-3">{LINEUP_MESSAGES.COLUMN_MEDIOCAMPISTA}</th>
              <th className="px-4 py-3">{LINEUP_MESSAGES.COLUMN_DELANTERO}</th>
              {showPoints && (
                <th className="px-4 py-3 text-right">{LINEUP_MESSAGES.COLUMN_POINTS}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {sortedPicks.map((pick) => {
              const isMine = pick.username === highlightUsername

              return (
                <tr
                  key={`${pick.eventDay}-${pick.username}`}
                  className={cn(
                    'border-b border-white/5 last:border-b-0 transition-colors',
                    isMine ? 'bg-accent/10' : 'hover:bg-white/[0.03]',
                  )}
                >
                  <td className="px-4 py-3.5 font-semibold text-foreground">
                    <span className={cn(isMine && 'text-accent')}>
                      {pick.alias}
                      {isMine && (
                        <span className="ml-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                          {LINEUP_MESSAGES.YOU_BADGE}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-foreground/90">{pick.defensor}</td>
                  <td className="px-4 py-3.5 text-sm text-foreground/90">{pick.mediocampista}</td>
                  <td className="px-4 py-3.5 text-sm text-foreground/90">{pick.delantero}</td>
                  {showPoints && (
                    <td className="px-4 py-3.5 text-right text-sm font-bold tabular-nums text-primary">
                      {formatLineupPoints(pick.points)}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
