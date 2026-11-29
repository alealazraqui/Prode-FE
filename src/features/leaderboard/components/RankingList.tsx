import { useRef, useState } from 'react'

import { cn } from '@/shared/lib/utils'

import type { RankingPlayer } from '../types/leaderboard.types'
import { formatRankingDif } from '../utils/formatRankingDif'

const POSITION_MEDAL = ['🥇', '🥈', '🥉'] as const

function rankColor(pos: number, isTop3: boolean, isHighlighted: boolean) {
  return cn(
    pos === 1 && 'text-yellow-400',
    pos === 2 && 'text-gray-200',
    pos === 3 && 'text-orange-400',
    !isTop3 && !isHighlighted && 'text-white/70',
    !isTop3 && isHighlighted && 'text-primary',
  )
}

type RankingCardProps = {
  player: RankingPlayer
  isSelected: boolean
  isHighlighted: boolean
  refCallback: (el: HTMLDivElement | null) => void
  onClick: () => void
}

function RankingCard({ player, isSelected, isHighlighted, refCallback, onClick }: RankingCardProps) {
  const isTop3 = player.rankingPosition <= 3
  const pos = player.rankingPosition

  return (
    <div
      ref={refCallback}
      role="option"
      aria-selected={isSelected}
      tabIndex={-1}
      onClick={onClick}
      className={cn(
        'ranking-card group flex cursor-pointer items-stretch overflow-hidden rounded-xl border border-white/12 bg-[rgba(10,10,10,0.82)] backdrop-blur-lg',
        'hover:border-accent/40',
        pos === 1 && 'border-l-4 border-l-yellow-400',
        pos === 2 && 'border-l-4 border-l-gray-300',
        pos === 3 && 'border-l-4 border-l-orange-400',
        isSelected && 'bg-accent/10 ring-1 ring-accent/30',
        !isSelected && isHighlighted && 'bg-primary/5',
      )}
    >
      {/* ── Position column ── */}
      <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-0.5 sm:w-32">
        {isTop3 ? (
          <span className="text-3xl leading-none sm:text-4xl">{POSITION_MEDAL[pos - 1]}</span>
        ) : (
          <span
            className={cn(
              'text-4xl font-black leading-none tabular-nums sm:text-5xl',
              rankColor(pos, isTop3, isHighlighted),
            )}
          >
            {pos}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 items-center px-3 py-4 sm:px-4">
        <p className="truncate text-base font-bold text-white sm:text-lg">
          {player.alias}
          {isHighlighted && (
            <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-primary">
              (vos)
            </span>
          )}
        </p>
      </div>

      {/* ── Score column ── */}
      <div className="flex w-24 shrink-0 flex-col items-center justify-center gap-0.5 sm:w-36">
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span
            className={cn(
              'text-3xl font-black leading-none tabular-nums sm:text-4xl',
              rankColor(pos, isTop3, isHighlighted),
            )}
          >
            {player.score}
          </span>
          <span
            className={cn(
              'text-sm font-bold leading-none tabular-nums sm:text-base',
              player.rankingDif > 0 && 'text-accent',
              player.rankingDif < 0 && 'text-destructive',
              player.rankingDif === 0 && 'text-white/40',
            )}
            aria-label={
              player.rankingDif > 0
                ? `Subió ${player.rankingDif} posiciones`
                : player.rankingDif < 0
                  ? `Bajó ${Math.abs(player.rankingDif)} posiciones`
                  : 'Sin cambio de posición'
            }
          >
            {formatRankingDif(player.rankingDif)}
          </span>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/50">
          pts
        </span>
      </div>
    </div>
  )
}

type RankingListProps = {
  players: RankingPlayer[]
  highlightUsername?: string
}

export function RankingList({ players, highlightUsername }: RankingListProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!players.length) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => {
        const next = prev === null ? 0 : Math.min(prev + 1, players.length - 1)
        rowRefs.current[next]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        return next
      })
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => {
        if (prev === null) return 0
        const next = Math.max(prev - 1, 0)
        rowRefs.current[next]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        return next
      })
    }
  }

  return (
    <div
      role="listbox"
      aria-label="Ranking de jugadores"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="mx-auto flex w-full max-w-6xl flex-col gap-3 py-1 focus:outline-none sm:gap-4 sm:py-2"
    >
      {players.map((player, index) => (
        <RankingCard
          key={player.username}
          player={player}
          isSelected={selectedIndex === index}
          isHighlighted={player.username === highlightUsername}
          refCallback={(el) => {
            rowRefs.current[index] = el
          }}
          onClick={() => setSelectedIndex(index)}
        />
      ))}
    </div>
  )
}
