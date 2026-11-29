import { Trophy } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { HomeSidebar } from '@/features/home/components/HomeSidebar'

import { LEADERBOARD_MESSAGES } from '../constants/leaderboard.constants'
import { RankingList } from '../components/RankingList'
import { RankingPositionEffect } from '../components/RankingPositionEffect'
import { useRankingPageQueries } from '../hooks/useRankingPageQueries'

function RankingErrorState({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-base font-medium text-foreground">{LEADERBOARD_MESSAGES.LOAD_ERROR}</p>
      <Button disabled={isRetrying} onClick={onRetry} type="button" variant="outline">
        {isRetrying ? 'Reintentando...' : 'Reintentar'}
      </Button>
    </div>
  )
}

type RankingHeaderProps = {
  playerCount: number
}

function RankingHeader({ playerCount }: RankingHeaderProps) {
  return (
    <div
      className="flex shrink-0 items-center justify-between border-b px-4 py-3"
      style={{
        borderColor: 'rgba(34,197,94,0.2)',
        background: 'linear-gradient(90deg, rgba(34,197,94,0.08) 0%, transparent 100%)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <Trophy
          size={17}
          className="shrink-0 text-primary"
          style={{ filter: 'drop-shadow(0 0 4px rgba(234,179,8,0.5))' }}
        />
        <h1
          className="text-base font-black tracking-[0.25em] uppercase"
          style={{
            background: 'linear-gradient(90deg, #22c55e 0%, #eab308 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Ranking
        </h1>
      </div>
      <span className="text-xs text-muted-foreground">{playerCount} jugadores</span>
    </div>
  )
}

export function RankingPage() {
  const { user, players, isError, isFetching, refetchFailed, isContentReady, isUserReady, playerCount } =
    useRankingPageQueries()

  const content = (() => {
    if (isError) {
      return <RankingErrorState isRetrying={isFetching} onRetry={refetchFailed} />
    }
    if (!isContentReady || !user || !players) {
      return (
        <div
          className="min-h-0 flex-1"
          aria-busy="true"
          aria-label="Cargando ranking"
        />
      )
    }
    if (players.length === 0) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-base font-medium text-muted-foreground">
            {LEADERBOARD_MESSAGES.EMPTY}
          </p>
        </div>
      )
    }
    return <RankingList players={players} highlightUsername={user.username} />
  })()

  const sidebar = isUserReady && user ? <HomeSidebar user={user} /> : undefined

  return (
    <div className="flex min-h-svh bg-[#0a0a0a]">
      {sidebar}
      <div className="flex min-h-svh min-w-0 flex-1 flex-col">
        <RankingHeader playerCount={playerCount} />
        <main
          className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4 sm:px-6"
          aria-label="Ranking de jugadores"
        >
          {isContentReady && user ? (
            <RankingPositionEffect rankingPosition={user.rankingPosition} />
          ) : null}
          {content}
        </main>
      </div>
    </div>
  )
}
