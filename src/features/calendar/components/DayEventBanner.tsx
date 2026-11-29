import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

import { CALENDAR_MESSAGES } from '../constants/calendar.constants'
import { DayEventType } from '../types/dayEventType'

type DayEventBannerProps = {
  eventType?: DayEventType
  trailingAction?: ReactNode
}

const BANNER_CONFIG = {
  [DayEventType.Robo]: {
    alertMessage: CALENDAR_MESSAGES.STEAL_DAY_ALERT,
    iconClassName: 'special-day-alert-icon special-day-alert-icon--steal',
    textClassName: 'special-day-alert-text special-day-alert-text--steal',
  },
  [DayEventType.Jugadores]: {
    alertMessage: CALENDAR_MESSAGES.PLAYERS_DAY_ALERT,
    iconClassName: 'special-day-alert-icon special-day-alert-icon--players',
    textClassName: 'special-day-alert-text special-day-alert-text--players',
  },
} as const

function CenteredAlertRow({
  iconClassName,
  textClassName,
  alertMessage,
}: {
  iconClassName: string
  textClassName: string
  alertMessage: string
}) {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4">
      <TriangleAlert
        className={`${iconClassName} h-9 w-9 shrink-0 sm:h-11 sm:w-11`}
        aria-hidden
        strokeWidth={2.5}
      />
      <p
        className={`${textClassName} text-center text-lg font-black uppercase tracking-wider sm:text-2xl`}
      >
        {alertMessage}
      </p>
      <TriangleAlert
        className={`${iconClassName} special-day-alert-icon--delay h-9 w-9 shrink-0 sm:h-11 sm:w-11`}
        aria-hidden
        strokeWidth={2.5}
      />
    </div>
  )
}

export function DayEventBanner({ eventType, trailingAction }: DayEventBannerProps) {
  if (eventType !== DayEventType.Robo && eventType !== DayEventType.Jugadores) {
    return null
  }

  const config = BANNER_CONFIG[eventType]
  const hasTrailingAction = trailingAction != null

  return (
    <section
      className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 pb-2 sm:gap-4 sm:px-8"
      aria-label={config.alertMessage}
    >
      {hasTrailingAction ? (
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <TriangleAlert
              className={`${config.iconClassName} h-9 w-9 shrink-0 sm:h-11 sm:w-11`}
              aria-hidden
              strokeWidth={2.5}
            />
            <p
              className={`${config.textClassName} text-left text-lg font-black uppercase tracking-wider sm:text-2xl`}
            >
              {config.alertMessage}
            </p>
          </div>
          <div className="flex shrink-0 justify-end">{trailingAction}</div>
        </div>
      ) : (
        <CenteredAlertRow
          iconClassName={config.iconClassName}
          textClassName={config.textClassName}
          alertMessage={config.alertMessage}
        />
      )}
    </section>
  )
}
