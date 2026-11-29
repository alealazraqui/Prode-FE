import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'

type StealVictimSelectorProps = {
  eligibleUsers: string[]
  isPending?: boolean
  onConfirm: (victimUsername: string) => void
  onCancel?: () => void
}

export function StealVictimSelector({
  eligibleUsers,
  isPending = false,
  onConfirm,
  onCancel,
}: StealVictimSelectorProps) {
  const [selectedUsername, setSelectedUsername] = useState<string | null>(null)

  function handleConfirm() {
    if (selectedUsername == null) return
    onConfirm(selectedUsername)
  }

  return (
    <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-3 sm:p-4">
      <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300/80">
        {CALENDAR_MESSAGES.STEAL_VICTIM_SELECT_LABEL}
      </p>
      <ul className="mt-2 flex flex-col gap-1" role="listbox" aria-label={CALENDAR_MESSAGES.STEAL_VICTIM_SELECT_LABEL}>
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
                  isSelected && 'bg-amber-500/15 ring-1 ring-amber-400/60 text-amber-100',
                  !isSelected && 'text-foreground',
                )}
              >
                {username}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-3 flex justify-end gap-2">
        {onCancel != null && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="border-white/15 text-foreground"
            onClick={onCancel}
            disabled={isPending}
          >
            {CALENDAR_MESSAGES.STEAL_VICTIM_CANCEL}
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          className="bg-amber-500 text-black hover:bg-amber-400"
          disabled={selectedUsername == null || isPending}
          onClick={handleConfirm}
        >
          {isPending ? 'Confirmando...' : CALENDAR_MESSAGES.STEAL_VICTIM_CONFIRM}
        </Button>
      </div>
    </div>
  )
}
