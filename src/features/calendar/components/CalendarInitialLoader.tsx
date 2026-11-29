import { FootballSpinnerBall } from '@/shared/components/loading/FootballSpinnerBall'

export function CalendarInitialLoader() {
  return (
    <div
      role="status"
      aria-label="Cargando calendario"
      className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-black/80"
    >
      <FootballSpinnerBall />
    </div>
  )
}
