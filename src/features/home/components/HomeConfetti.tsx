import { useEffect, useRef } from 'react'

const CONFETTI_ENABLED = import.meta.env.VITE_ENABLE_HOME_CONFETTI !== 'false'
const DURATION_MS = 15000
const FADE_START_MS = DURATION_MS - 1000
const PARTICLE_COUNT = 75
const COLORS = ['#22c55e', '#4ade80', '#86efac', '#eab308', '#fde047', '#fef08a', '#ffffff']

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotationSpeed: number
  w: number
  h: number
  color: string
  opacity: number
}

function createParticles(canvasWidth: number): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * canvasWidth,
    y: -20 - Math.random() * 200,
    vx: (Math.random() - 0.5) * 2.5,
    vy: 1.8 + Math.random() * 2.5,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.12,
    w: 6 + Math.random() * 8,
    h: 3 + Math.random() * 5,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    opacity: 0.65 + Math.random() * 0.35,
  }))
}

function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId: number

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()

    const particles = createParticles(canvas.width)
    const startTime = performance.now()

    const draw = (now: number) => {
      const elapsed = now - startTime

      if (elapsed >= DURATION_MS) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        return
      }

      const fadeRatio =
        elapsed > FADE_START_MS ? 1 - (elapsed - FADE_START_MS) / (DURATION_MS - FADE_START_MS) : 1

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed

        if (p.x < -20) p.x = canvas.width + 20
        if (p.x > canvas.width + 20) p.x = -20
        if (p.y > canvas.height + 20) {
          p.y = -20 - Math.random() * 40
          p.x = Math.random() * canvas.width
        }

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.globalAlpha = p.opacity * fadeRatio
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}

export function HomeConfetti() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!CONFETTI_ENABLED || prefersReducedMotion) return null

  return <ConfettiCanvas />
}
