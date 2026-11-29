import { useState } from 'react'

import type { DayEventType } from '@/features/calendar/types/dayEventType'
import type { Match } from '@/features/calendar/types/match.types'

import { useSaveLineupPick } from '../hooks/useSaveLineupPick'
import type { GetLineupPicksResponse, LineupPickFormValues } from '../types/lineup.types'
import { getMyLineupPickForDay } from '../utils/getMyLineupPickForDay'
import { LineupSectionView, resolveLineupSectionView } from '../utils/resolveLineupSectionView'

import { LineupPicksButton } from './LineupPicksButton'
import { LineupPicksDialog } from './LineupPicksDialog'

type LineupPicksBannerActionProps = {
  eventType?: DayEventType
  selectedDay: string
  todayKey: string
  dayMatches: Match[]
  lineupPicks: GetLineupPicksResponse
}

export function LineupPicksBannerAction({
  eventType,
  selectedDay,
  todayKey,
  dayMatches,
  lineupPicks,
}: LineupPicksBannerActionProps) {
  const view = resolveLineupSectionView({
    eventType,
    selectedDay,
    todayKey,
    dayMatches,
  })

  const [dialogOpen, setDialogOpen] = useState(false)
  const saveLineupPick = useSaveLineupPick()

  if (view !== LineupSectionView.Placeholder) {
    return null
  }

  const initialPicks = getMyLineupPickForDay(lineupPicks, selectedDay)

  function handleSave(picks: LineupPickFormValues) {
    saveLineupPick.mutate(
      {
        eventDay: selectedDay,
        defensor: picks.defensor.trim(),
        mediocampista: picks.mediocampista.trim(),
        delantero: picks.delantero.trim(),
      },
      {
        onSuccess: () => setDialogOpen(false),
      },
    )
  }

  return (
    <>
      <LineupPicksButton
        onClick={() => setDialogOpen(true)}
        disabled={saveLineupPick.isPending}
      />
      <LineupPicksDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialPicks={initialPicks}
        onSave={handleSave}
        isSaving={saveLineupPick.isPending}
      />
    </>
  )
}
