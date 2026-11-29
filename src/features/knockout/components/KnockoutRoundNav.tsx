import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'

import { cn } from '@/shared/lib/utils'

import type { KnockoutRoundData } from '../types/knockout.types'

type KnockoutRoundNavProps = {
  activeRound: number
  rounds: KnockoutRoundData[]
  onRoundChange: (round: number) => void
  className?: string
}

export function KnockoutRoundNav({
  activeRound,
  rounds,
  onRoundChange,
  className,
}: KnockoutRoundNavProps) {
  const currentIndex = rounds.findIndex((round) => round.round === activeRound)
  const currentRound = currentIndex >= 0 ? rounds[currentIndex] : undefined

  const canGoPrev = currentIndex > 0
  const canGoNext = currentIndex >= 0 && currentIndex < rounds.length - 1

  const handlePrev = () => {
    if (canGoPrev) onRoundChange(rounds[currentIndex - 1].round)
  }

  const handleNext = () => {
    if (canGoNext) onRoundChange(rounds[currentIndex + 1].round)
  }

  return (
    <div className={cn('relative z-10 px-4 pt-4', className)}>
      <div className="mx-auto flex w-full max-w-4xl items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Ronda anterior"
          disabled={!canGoPrev}
          onClick={handlePrev}
          className="h-9 w-9 rounded-lg border-white/15 bg-black/45 text-foreground hover:border-accent/40 hover:bg-accent/10"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex h-9 min-w-0 flex-1 max-w-xs items-center justify-center rounded-lg border border-white/15 bg-black/45 px-4 text-sm font-bold capitalize shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          {currentRound?.label ?? ''}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Ronda siguiente"
          disabled={!canGoNext}
          onClick={handleNext}
          className="h-9 w-9 rounded-lg border-white/15 bg-black/45 text-foreground hover:border-accent/40 hover:bg-accent/10"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
