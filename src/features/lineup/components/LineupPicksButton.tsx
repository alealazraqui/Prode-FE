import { Button } from '@/shared/components/ui/button'

import { LINEUP_MESSAGES } from '../constants/lineup.constants'

type LineupPicksButtonProps = {
  onClick: () => void
  disabled?: boolean
}

export function LineupPicksButton({ onClick, disabled }: LineupPicksButtonProps) {
  return (
    <Button
      type="button"
      className="w-full shrink-0 whitespace-nowrap py-4 text-sm font-bold shadow-lg sm:w-auto sm:px-5 sm:py-5 sm:text-base"
      onClick={onClick}
      disabled={disabled}
    >
      {LINEUP_MESSAGES.PICKS_BUTTON_LABEL}
    </Button>
  )
}
