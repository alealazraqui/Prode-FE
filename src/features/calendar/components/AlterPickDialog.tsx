import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { cn } from '@/shared/lib/utils'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import {
  AlterDelta,
  AlterScoreSide,
  type AlterDelta as AlterDeltaValue,
  type AlterScoreSide as AlterScoreSideValue,
  type CreateAlterPickRequest,
} from '../types/alter.types'

type AlterPickDialogProps = {
  open: boolean
  eligibleUsers: string[]
  matchId: string
  calendarDate: string
  isPending?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (request: CreateAlterPickRequest) => void
}

const OPTION_BUTTON_CLASS =
  'min-h-11 rounded-md border border-white/12 bg-white/5 px-3 py-2 text-center text-sm font-semibold text-foreground transition-colors hover:bg-white/10'

const SELECTED_OPTION_BUTTON_CLASS = 'border-amber-400/60 bg-amber-500/15 text-amber-100'

const SIDE_OPTIONS: Array<{ value: AlterScoreSideValue; label: string }> = [
  { value: AlterScoreSide.Home, label: CALENDAR_MESSAGES.ALTER_SIDE_HOME },
  { value: AlterScoreSide.Away, label: CALENDAR_MESSAGES.ALTER_SIDE_AWAY },
]

const DELTA_OPTIONS: Array<{ value: AlterDeltaValue; label: string }> = [
  { value: AlterDelta.Increment, label: CALENDAR_MESSAGES.ALTER_DELTA_INCREMENT },
  { value: AlterDelta.Decrement, label: CALENDAR_MESSAGES.ALTER_DELTA_DECREMENT },
]

export function AlterPickDialog({
  open,
  eligibleUsers,
  matchId,
  calendarDate,
  isPending = false,
  onOpenChange,
  onConfirm,
}: AlterPickDialogProps) {
  const [selectedUsername, setSelectedUsername] = useState<string | null>(null)
  const [selectedSide, setSelectedSide] = useState<AlterScoreSideValue | null>(null)
  const [selectedDelta, setSelectedDelta] = useState<AlterDeltaValue | null>(null)

  const selectedUsernameIsEligible =
    selectedUsername != null && eligibleUsers.includes(selectedUsername)
  const canConfirm =
    selectedUsernameIsEligible && selectedSide != null && selectedDelta != null && !isPending

  function resetSelection() {
    setSelectedUsername(null)
    setSelectedSide(null)
    setSelectedDelta(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetSelection()
    }
    onOpenChange(nextOpen)
  }

  function handleConfirm() {
    if (
      selectedUsername == null ||
      !eligibleUsers.includes(selectedUsername) ||
      selectedSide == null ||
      selectedDelta == null ||
      isPending
    ) {
      return
    }

    onConfirm({
      calendarDate,
      matchId,
      victimUsername: selectedUsername,
      side: selectedSide,
      delta: selectedDelta,
    })
    resetSelection()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{CALENDAR_MESSAGES.ALTER_PICK_DIALOG_TITLE}</DialogTitle>
          <DialogDescription>{CALENDAR_MESSAGES.ALTER_PICK_DIALOG_DESCRIPTION}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <section className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3 sm:p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300/80">
              {CALENDAR_MESSAGES.ALTER_VICTIM_SELECT_LABEL}
            </p>
            <ul
              className="mt-2 grid max-h-40 gap-1 overflow-y-auto pr-2 [scrollbar-color:rgba(251,191,36,0.45)_rgba(255,255,255,0.06)] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-amber-400/45 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-white/5"
              role="listbox"
              aria-label={CALENDAR_MESSAGES.ALTER_VICTIM_SELECT_LABEL}
            >
              {eligibleUsers.map((username) => {
                const isSelected = selectedUsername === username

                return (
                  <li key={username} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedUsername(username)}
                      className={cn(
                        'w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-white/10',
                        isSelected && 'bg-amber-500/15 text-amber-100 ring-1 ring-amber-400/60',
                        !isSelected && 'text-foreground',
                      )}
                    >
                      {username}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="grid gap-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300/80">
              {CALENDAR_MESSAGES.ALTER_SIDE_SELECT_LABEL}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SIDE_OPTIONS.map((option) => {
                const isSelected = selectedSide === option.value

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSide(option.value)}
                    className={cn(
                      OPTION_BUTTON_CLASS,
                      isSelected && SELECTED_OPTION_BUTTON_CLASS,
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="grid gap-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300/80">
              {CALENDAR_MESSAGES.ALTER_DELTA_SELECT_LABEL}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DELTA_OPTIONS.map((option) => {
                const isSelected = selectedDelta === option.value

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDelta(option.value)}
                    className={cn(
                      OPTION_BUTTON_CLASS,
                      isSelected && SELECTED_OPTION_BUTTON_CLASS,
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="min-w-[6.5rem] border-white/15 text-foreground"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            {CALENDAR_MESSAGES.ALTER_PICK_CANCEL}
          </Button>
          <Button
            type="button"
            className="min-w-[11rem] bg-amber-500 font-bold text-black hover:bg-amber-400"
            disabled={!canConfirm}
            onClick={handleConfirm}
          >
            {isPending ? CALENDAR_MESSAGES.ALTER_PICK_PENDING : CALENDAR_MESSAGES.ALTER_PICK_CONFIRM}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
