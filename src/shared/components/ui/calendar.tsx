import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'
import { DayPicker } from 'react-day-picker'
import { es } from 'react-day-picker/locale'

import { cn } from '@/shared/lib/utils'

import 'react-day-picker/style.css'

const dayPickerNavButtonClass =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/15 hover:text-foreground'

const dayPickerDayButtonClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-md text-sm font-normal transition-colors hover:bg-accent/15 hover:text-foreground'

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      locale={es}
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col gap-2',
        month: 'flex flex-col gap-3',
        month_caption: 'flex justify-center pt-1 relative items-center w-full',
        caption_label: 'text-sm font-semibold capitalize text-foreground',
        nav: 'flex items-center gap-1',
        button_previous: cn(dayPickerNavButtonClass, 'absolute left-1'),
        button_next: cn(dayPickerNavButtonClass, 'absolute right-1'),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'text-muted-foreground w-9 font-medium text-[0.7rem] uppercase',
        week: 'flex w-full mt-1',
        day: 'relative p-0 text-center text-sm',
        day_button: cn(dayPickerDayButtonClass, 'aria-selected:opacity-100'),
        selected:
          'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground rounded-md',
        today: 'rounded-md border border-primary/40 text-primary',
        outside: 'text-muted-foreground/40 aria-selected:text-muted-foreground',
        disabled: 'text-muted-foreground/30 opacity-40',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          const Icon = orientation === 'left' ? ChevronLeft : ChevronRight
          return <Icon className="h-4 w-4" />
        },
      }}
      {...props}
    />
  )
}

Calendar.displayName = 'Calendar'

export { Calendar }
