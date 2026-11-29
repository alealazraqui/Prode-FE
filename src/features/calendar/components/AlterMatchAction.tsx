import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { useCreateAlterPick } from '../hooks/useCreateAlterPick'
import {
  AlterDelta,
  AlterScoreSide,
  type AlterMatchActionConfig,
} from '../types/alter.types'
import { AlterPickDialog } from './AlterPickDialog'

function formatSide(side: AlterScoreSide): string {
  return side === AlterScoreSide.Home
    ? CALENDAR_MESSAGES.ALTER_SIDE_HOME
    : CALENDAR_MESSAGES.ALTER_SIDE_AWAY
}

function formatDelta(delta: AlterDelta): string {
  return delta === AlterDelta.Increment
    ? CALENDAR_MESSAGES.ALTER_DELTA_INCREMENT
    : CALENDAR_MESSAGES.ALTER_DELTA_DECREMENT
}

export function AlterMatchAction({
  isAvailable,
  eligibleUsers,
  currentPick,
  matchId,
  calendarDate,
}: AlterMatchActionConfig) {
  const [isOpen, setIsOpen] = useState(false)
  const createAlterPick = useCreateAlterPick()

  if (!isAvailable && currentPick == null) {
    return null
  }

  if (currentPick != null) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-500/5 px-3 py-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300/80">
            {CALENDAR_MESSAGES.ALTER_PICK_ACTIVE_PICK}
          </span>
          <span className="truncate text-sm font-semibold text-amber-100">
            {currentPick.victimUsername} - {formatSide(currentPick.side)} {formatDelta(currentPick.delta)}
          </span>
        </div>
        <span className="shrink-0 rounded-md border border-amber-400/20 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-200/80">
          {CALENDAR_MESSAGES.ALTER_PICK_SUCCESS}
        </span>
      </div>
    )
  }

  return (
    <div className="flex justify-end">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-9 min-w-[7rem] border-amber-400/50 bg-amber-500/10 px-4 text-xs font-bold uppercase tracking-wide text-amber-300 hover:bg-amber-500/20 hover:text-amber-200"
        onClick={() => setIsOpen(true)}
        disabled={eligibleUsers.length === 0 || createAlterPick.isPending}
      >
        {CALENDAR_MESSAGES.ALTER_MATCH_ACTION}
      </Button>
      <AlterPickDialog
        open={isOpen}
        eligibleUsers={eligibleUsers}
        matchId={matchId}
        calendarDate={calendarDate}
        isPending={createAlterPick.isPending}
        onOpenChange={setIsOpen}
        onConfirm={(request) => {
          createAlterPick.mutate(request, {
            onSuccess: () => setIsOpen(false),
          })
        }}
      />
    </div>
  )
}
