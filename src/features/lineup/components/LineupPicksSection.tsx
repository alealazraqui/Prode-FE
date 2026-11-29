import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible'
import { cn } from '@/shared/lib/utils'

import type { DayEventType } from '@/features/calendar/types/dayEventType'
import type { Match } from '@/features/calendar/types/match.types'

import { LINEUP_MESSAGES } from '../constants/lineup.constants'
import type { GetLineupPicksResponse, LineupPick } from '../types/lineup.types'
import { getLineupPicksForDay } from '../utils/getLineupPicksForDay'
import { LineupSectionView, resolveLineupSectionView } from '../utils/resolveLineupSectionView'

import { LineupPicksTable } from './LineupPicksTable'

type LineupPicksSectionProps = {
  eventType?: DayEventType
  selectedDay: string
  todayKey: string
  dayMatches: Match[]
  lineupPicks?: GetLineupPicksResponse
  currentUsername?: string
}

export function LineupPicksSection({
  eventType,
  selectedDay,
  todayKey,
  dayMatches,
  lineupPicks,
  currentUsername,
}: LineupPicksSectionProps) {
  const view = resolveLineupSectionView({
    eventType,
    selectedDay,
    todayKey,
    dayMatches,
  })

  if (view === LineupSectionView.Hidden || view === LineupSectionView.Placeholder || lineupPicks == null) {
    return null
  }

  const picks = getLineupPicksForDay(lineupPicks, selectedDay, view)

  if (picks.length === 0) {
    return null
  }

  return (
    <section
      className="relative z-10 mx-auto mt-4 w-full max-w-5xl"
      aria-label={LINEUP_MESSAGES.TABLE_ARIA_LABEL}
    >
      <LineupPicksTableCollapsible picks={picks} highlightUsername={currentUsername} />
    </section>
  )
}

type LineupPicksTableCollapsibleProps = {
  picks: LineupPick[]
  highlightUsername?: string
}

function LineupPicksTableCollapsible({
  picks,
  highlightUsername,
}: LineupPicksTableCollapsibleProps) {
  const [open, setOpen] = useState(false)
  const playerCount = picks.length

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger
        type="button"
        className={cn(
          'flex w-full items-center justify-between gap-3 rounded-xl border border-white/12 bg-[rgba(10,10,10,0.82)] px-4 py-3.5 text-left backdrop-blur-lg transition-colors',
          'hover:border-accent/35 hover:bg-[rgba(10,10,10,0.9)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        )}
        aria-expanded={open}
      >
        <div className="min-w-0">
          <p className="text-base font-bold text-foreground sm:text-lg">
            {LINEUP_MESSAGES.DAY_RESULTS_TITLE}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {playerCount === 1
              ? LINEUP_MESSAGES.PLAYERS_SECTION_SUBTITLE_ONE
              : LINEUP_MESSAGES.PLAYERS_SECTION_SUBTITLE.replace('{count}', String(playerCount))}
          </p>
        </div>
        <ChevronDown
          className={cn(
            'size-5 shrink-0 text-muted-foreground transition-transform duration-200',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-4 data-[state=closed]:animate-none">
        <LineupPicksTable picks={picks} showPoints highlightUsername={highlightUsername} />
      </CollapsibleContent>
    </Collapsible>
  )
}
