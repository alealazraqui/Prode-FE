import { CalendarDays } from 'lucide-react'

type CalendarHeaderProps = {
  dayLabel: string
  matchCount: number
}

export function CalendarHeader({ dayLabel, matchCount }: CalendarHeaderProps) {
  return (
    <div
      className="relative z-10 flex shrink-0 items-center justify-between border-b px-4 py-3 backdrop-blur-sm"
      style={{
        borderColor: 'rgba(34,197,94,0.2)',
        background: 'linear-gradient(90deg, rgba(34,197,94,0.12) 0%, rgba(10,10,10,0.85) 55%, transparent 100%)',
      }}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <CalendarDays
          size={17}
          className="shrink-0 text-primary"
          style={{ filter: 'drop-shadow(0 0 4px rgba(234,179,8,0.5))' }}
        />
        <div className="min-w-0">
          <h1
            className="text-base font-black tracking-[0.2em] uppercase"
            style={{
              background: 'linear-gradient(90deg, #22c55e 0%, #eab308 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Calendario
          </h1>
          <p className="truncate text-xs capitalize text-muted-foreground">{dayLabel}</p>
        </div>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">
        {matchCount} {matchCount === 1 ? 'partido' : 'partidos'}
      </span>
    </div>
  )
}
