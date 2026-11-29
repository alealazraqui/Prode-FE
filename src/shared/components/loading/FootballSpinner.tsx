import { FootballSpinnerBall } from '@/shared/components/loading/FootballSpinnerBall'

export function FootballSpinner() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando"
      className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center bg-black/35 backdrop-blur-[2px]"
    >
      <FootballSpinnerBall />
    </div>
  )
}
