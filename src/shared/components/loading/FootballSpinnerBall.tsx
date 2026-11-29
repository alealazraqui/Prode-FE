import footballBall from '@/assets/loading/football-ball.png'
import { cn } from '@/shared/lib/utils'

type FootballSpinnerBallProps = {
  className?: string
  ballClassName?: string
}

export function FootballSpinnerBall({ className, ballClassName }: FootballSpinnerBallProps) {
  return (
    <div className={cn('football-spinner-bounce', className)} aria-hidden>
      <img src={footballBall} alt="" className={cn('football-spinner-ball', ballClassName)} />
    </div>
  )
}
