import { Button } from '@/shared/components/ui/button'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'

type CalendarErrorStateProps = {
  onRetry: () => void
  isRetrying: boolean
}

export function CalendarErrorState({ onRetry, isRetrying }: CalendarErrorStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-base font-medium text-foreground">{CALENDAR_MESSAGES.LOAD_ERROR}</p>
      <Button disabled={isRetrying} onClick={onRetry} type="button" variant="outline">
        {isRetrying ? 'Reintentando...' : 'Reintentar'}
      </Button>
    </div>
  )
}
