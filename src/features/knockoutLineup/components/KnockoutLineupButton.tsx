import { Users } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'

import { KNOCKOUT_LINEUP_MESSAGES } from '../constants/knockoutLineup.constants'

type KnockoutLineupButtonProps = {
  onClick: () => void
  disabled?: boolean
  className?: string
  label?: string
  showIcon?: boolean
}

export function KnockoutLineupButton({
  onClick,
  disabled,
  className,
  label = KNOCKOUT_LINEUP_MESSAGES.BUTTON_LABEL,
  showIcon = true,
}: KnockoutLineupButtonProps) {
  return (
    <Button
      type="button"
      className={cn(
        'h-11 shrink-0 gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-bold shadow-[0_10px_28px_rgba(234,179,8,0.28)] sm:text-base',
        className,
      )}
      onClick={onClick}
      disabled={disabled}
    >
      {showIcon ? <Users className="size-4 shrink-0" aria-hidden /> : null}
      {label}
    </Button>
  )
}
