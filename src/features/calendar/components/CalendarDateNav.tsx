import { useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Calendar } from '@/shared/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { cn } from '@/shared/lib/utils'

import {
  getArgentinaDayKey,
  parseDayKey,
  snapToNearestMatchDay,
} from '../utils/calendarDayUtils'

type CalendarDateNavProps = {
  selectedDay: string
  sortedDays: string[]
  onDayChange: (dayKey: string) => void
}

export function CalendarDateNav({ selectedDay, sortedDays, onDayChange }: CalendarDateNavProps) {
  const [isOpen, setIsOpen] = useState(false)

  const selectedDate = parseDayKey(selectedDay)

  const canGoPrev = sortedDays.indexOf(selectedDay) > 0
  const canGoNext = sortedDays.indexOf(selectedDay) >= 0 && sortedDays.indexOf(selectedDay) < sortedDays.length - 1

  const handlePrev = () => {
    const index = sortedDays.indexOf(selectedDay)
    if (index > 0) onDayChange(sortedDays[index - 1])
  }

  const handleNext = () => {
    const index = sortedDays.indexOf(selectedDay)
    if (index >= 0 && index < sortedDays.length - 1) onDayChange(sortedDays[index + 1])
  }

  const handleSelect = (date: Date | undefined) => {
    if (!date) return
    const picked = getArgentinaDayKey(date)
    const snapped = snapToNearestMatchDay(picked, sortedDays)
    onDayChange(snapped)
    setIsOpen(false)
  }

  return (
    <div className="relative z-10 flex items-center justify-center gap-2 px-4 py-3">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Día anterior con partidos"
        disabled={!canGoPrev}
        onClick={handlePrev}
        className="border-white/15 bg-black/40 text-foreground hover:border-accent/40 hover:bg-accent/10"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              'min-w-[220px] justify-start gap-2 border-white/15 bg-black/40 font-semibold capitalize',
              'hover:border-accent/40 hover:bg-accent/10',
            )}
          >
            <CalendarIcon className="h-4 w-4 text-accent" />
            {format(selectedDate, 'EEEE d MMM yyyy', { locale: es })}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="center" className="p-0">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            modifiers={{
              hasMatches: sortedDays.map(parseDayKey),
            }}
            modifiersClassNames={{
              hasMatches: 'relative after:absolute after:bottom-1 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-primary',
            }}
          />
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Día siguiente con partidos"
        disabled={!canGoNext}
        onClick={handleNext}
        className="border-white/15 bg-black/40 text-foreground hover:border-accent/40 hover:bg-accent/10"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
