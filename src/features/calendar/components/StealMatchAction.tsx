import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { useCreateStealPick } from '../hooks/useCreateStealPick'
import { useDeleteStealPick } from '../hooks/useDeleteStealPick'

import { StealVictimSelector } from './StealVictimSelector'

export type StealMatchActionConfig = {
  isAvailable: boolean
  eligibleUsers: string[]
  currentPick?: string
  matchId: string
  calendarDate: string
}

type StealMatchActionProps = StealMatchActionConfig

export function StealMatchAction({
  isAvailable,
  eligibleUsers,
  currentPick,
  matchId,
  calendarDate,
}: StealMatchActionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const createStealPick = useCreateStealPick()
  const deleteStealPick = useDeleteStealPick()
  const isPending = createStealPick.isPending || deleteStealPick.isPending

  if (!isAvailable) {
    return null
  }

  const showSelector = isOpen || isEditing
  const showPickSummary = currentPick != null && !showSelector

  function handleConfirm(victimUsername: string) {
    createStealPick.mutate(
      { calendarDate, matchId, victimUsername },
      {
        onSuccess: () => {
          setIsOpen(false)
          setIsEditing(false)
        },
      },
    )
  }

  function handleCancel() {
    setIsOpen(false)
    setIsEditing(false)
  }

  function handleDeletePick() {
    deleteStealPick.mutate()
  }

  if (showSelector) {
    return (
      <StealVictimSelector
        eligibleUsers={eligibleUsers}
        isPending={isPending}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    )
  }

  if (showPickSummary) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-500/5 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-amber-400/80">
            {CALENDAR_MESSAGES.STEAL_VICTIM_ACTIVE_PICK}
          </span>
          <span className="truncate text-sm font-semibold text-amber-100">{currentPick}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/15 hover:text-amber-200"
            onClick={() => setIsEditing(true)}
            disabled={isPending}
          >
            {CALENDAR_MESSAGES.STEAL_VICTIM_EDIT}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-xs font-semibold text-red-300 hover:bg-red-500/10 hover:text-red-200"
            onClick={handleDeletePick}
            disabled={isPending}
          >
            {CALENDAR_MESSAGES.STEAL_VICTIM_CANCEL_PICK}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-end">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="border-amber-400/50 bg-amber-500/10 text-xs font-bold uppercase tracking-wide text-amber-300 hover:bg-amber-500/20 hover:text-amber-200"
        onClick={() => setIsOpen(true)}
        disabled={isPending}
      >
        {CALENDAR_MESSAGES.STEAL_MATCH_ACTION}
      </Button>
    </div>
  )
}
