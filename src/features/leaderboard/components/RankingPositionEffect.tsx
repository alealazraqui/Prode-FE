import { useEffect, useRef } from 'react'

import {
  RANKING_EFFECT_DURATION_MS,
  RANKING_EFFECT_FADE_MS,
  FALLING_PARTICLE_COUNT_DEFAULT,
  RANKING_POSITION_EFFECTS,
  type FallingEmojiEffectConfig,
} from '../constants/rankingPositionEffects.constants'

const EFFECTS_ENABLED = import.meta.env.VITE_ENABLE_RANKING_EFFECTS !== 'false'

const FIREWORK_COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444', '#a855f7', '#38bdf8', '#ffffff']

type ParticleSource =
  | { kind: 'emoji'; emoji: string }
  | { kind: 'image'; imageIndex: number }

type FallingParticle = {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotationSpeed: number
  wobblePhase: number
  wobbleSpeed: number
  size: number
  opacity: number
  source: ParticleSource
}

const FALLING_GRAVITY = 520
const FALLING_TERMINAL_VELOCITY = 640
const FALLING_INITIAL_VY_MIN = 120
const FALLING_INITIAL_VY_MAX = 280

type SparkParticle = {
  x: number
  y: number
  prevX: number
  prevY: number
  vx: number
  vy: number
  color: string
  opacity: number
  size: number
  decay: number
}

type BurstFlash = {
  x: number
  y: number
  radius: number
  maxRadius: number
  opacity: number
}

function getFadeRatio(elapsed: number): number {
  const fadeStart = RANKING_EFFECT_DURATION_MS - RANKING_EFFECT_FADE_MS
  if (elapsed <= fadeStart) return 1
  return 1 - (elapsed - fadeStart) / RANKING_EFFECT_FADE_MS
}

function getParticleSources(config: FallingEmojiEffectConfig): ParticleSource[] {
  const sources: ParticleSource[] = []

  for (const emoji of config.emojis ?? []) {
    sources.push({ kind: 'emoji', emoji })
  }
  for (let index = 0; index < (config.images?.length ?? 0); index++) {
    sources.push({ kind: 'image', imageIndex: index })
  }

  return sources
}

function pickRandomSource(sources: ParticleSource[]): ParticleSource {
  return sources[Math.floor(Math.random() * sources.length)]
}

function particleSizeForSource(source: ParticleSource): number {
  if (source.kind === 'image') {
    return 38 + Math.random() * 22
  }
  return 52 + Math.random() * 28
}

function randomInitialVy(): number {
  return FALLING_INITIAL_VY_MIN + Math.random() * (FALLING_INITIAL_VY_MAX - FALLING_INITIAL_VY_MIN)
}

function createFallingParticle(
  canvasWidth: number,
  y: number,
  sources: ParticleSource[],
): FallingParticle {
  const source = pickRandomSource(sources)
  return {
    x: Math.random() * canvasWidth,
    y,
    vx: (Math.random() - 0.5) * 90,
    vy: randomInitialVy(),
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 2.8,
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSpeed: 2 + Math.random() * 3,
    size: particleSizeForSource(source),
    opacity: 0.85 + Math.random() * 0.15,
    source,
  }
}

function createFallingParticles(
  canvasWidth: number,
  canvasHeight: number,
  sources: ParticleSource[],
  count: number,
): FallingParticle[] {
  return Array.from({ length: count }, (_, index) =>
    createFallingParticle(
      canvasWidth,
      -40 - (index / count) * (canvasHeight + 100),
      sources,
    ),
  )
}

function resetFallingParticle(
  particle: FallingParticle,
  canvasWidth: number,
  sources: ParticleSource[],
) {
  particle.source = pickRandomSource(sources)
  particle.x = Math.random() * canvasWidth
  particle.y = -30 - Math.random() * 55
  particle.vx = (Math.random() - 0.5) * 90
  particle.vy = randomInitialVy()
  particle.rotation = Math.random() * Math.PI * 2
  particle.rotationSpeed = (Math.random() - 0.5) * 2.8
  particle.wobblePhase = Math.random() * Math.PI * 2
  particle.size = particleSizeForSource(particle.source)
}

function loadImages(sources: string[]): Promise<HTMLImageElement[]> {
  return Promise.all(
    sources.map(
      (src) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image()
          image.onload = () => resolve(image)
          image.onerror = () => reject(new Error(`Failed to load image: ${src}`))
          image.src = src
        }),
    ),
  )
}

function drawFallingParticle(
  ctx: CanvasRenderingContext2D,
  particle: FallingParticle,
  fadeRatio: number,
  loadedImages: HTMLImageElement[],
) {
  ctx.save()
  ctx.translate(particle.x, particle.y)
  ctx.rotate(particle.rotation)
  ctx.globalAlpha = particle.opacity * fadeRatio

  if (particle.source.kind === 'emoji') {
    ctx.font = `${particle.size}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(particle.source.emoji, 0, 0)
  } else {
    const image = loadedImages[particle.source.imageIndex]
    if (image?.complete && image.naturalWidth > 0) {
      const aspectRatio = image.naturalWidth / image.naturalHeight
      const height = particle.size
      const width = height * aspectRatio
      ctx.drawImage(image, -width / 2, -height / 2, width, height)
    }
  }

  ctx.restore()
}

function createFireworkBurst(x: number, y: number, color?: string): SparkParticle[] {
  const burstColor = color ?? FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
  const sparkCount = 64 + Math.floor(Math.random() * 32)

  return Array.from({ length: sparkCount }, () => {
    const angle = Math.random() * Math.PI * 2
    const speed = 5 + Math.random() * 9
    return {
      x,
      y,
      prevX: x,
      prevY: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: Math.random() > 0.35 ? burstColor : '#ffffff',
      opacity: 1,
      size: 2.5 + Math.random() * 3,
      decay: 0.018 + Math.random() * 0.012,
    }
  })
}

function createBurstFlash(x: number, y: number): BurstFlash {
  return { x, y, radius: 6, maxRadius: 28 + Math.random() * 16, opacity: 0.7 }
}

function FallingEmojiCanvas({ config }: { config: FallingEmojiEffectConfig }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const sources = getParticleSources(config)
    if (sources.length === 0) return

    let rafId: number
    let cancelled = false

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()

    const startAnimation = (loadedImages: HTMLImageElement[]) => {
      const particleCount = config.particleCount ?? FALLING_PARTICLE_COUNT_DEFAULT
      const particles = createFallingParticles(canvas.width, canvas.height, sources, particleCount)
      const startTime = performance.now()
      let lastFrameTime = startTime

      const draw = (now: number) => {
        if (cancelled) return

        const elapsed = now - startTime
        if (elapsed >= RANKING_EFFECT_DURATION_MS) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          return
        }

        const dt = Math.min((now - lastFrameTime) / 1000, 0.04)
        lastFrameTime = now

        const fadeRatio = getFadeRatio(elapsed)
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        for (const particle of particles) {
          particle.wobblePhase += particle.wobbleSpeed * dt
          particle.vy = Math.min(particle.vy + FALLING_GRAVITY * dt, FALLING_TERMINAL_VELOCITY)
          particle.x += (particle.vx + Math.sin(particle.wobblePhase) * 28) * dt
          particle.y += particle.vy * dt
          particle.rotation += particle.rotationSpeed * dt

          if (particle.x < -50) particle.x = canvas.width + 50
          if (particle.x > canvas.width + 50) particle.x = -50
          if (particle.y > canvas.height + particle.size) {
            resetFallingParticle(particle, canvas.width, sources)
          }

          drawFallingParticle(ctx, particle, fadeRatio, loadedImages)
        }

        rafId = requestAnimationFrame(draw)
      }

      rafId = requestAnimationFrame(draw)
    }

    const imageSources = [...(config.images ?? [])]
    if (imageSources.length === 0) {
      startAnimation([])
    } else {
      void loadImages(imageSources)
        .then((loadedImages) => {
          if (!cancelled) startAnimation(loadedImages)
        })
        .catch(() => {
          if (!cancelled) startAnimation([])
        })
    }

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
    }
  }, [config])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}

function FireworksCanvas() {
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

    const sparks: SparkParticle[] = []
    const flashes: BurstFlash[] = []
    const startTime = performance.now()
    let nextBurstAt = 0

    const scheduleBurst = (elapsed: number, count = 1) => {
      const margin = 48
      for (let i = 0; i < count; i++) {
        const x = margin + Math.random() * (canvas.width - margin * 2)
        const y = margin + Math.random() * (canvas.height * 0.35)
        const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
        sparks.push(...createFireworkBurst(x, y, color))
        flashes.push(createBurstFlash(x, y))
      }
      nextBurstAt = elapsed + 140 + Math.random() * 180
    }

    const draw = (now: number) => {
      const elapsed = now - startTime
      if (elapsed >= RANKING_EFFECT_DURATION_MS) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        return
      }

      if (elapsed >= nextBurstAt) {
        scheduleBurst(elapsed, Math.random() > 0.5 ? 2 : 1)
      }

      const fadeRatio = getFadeRatio(elapsed)
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]
        f.radius += 6
        f.opacity -= 0.09

        if (f.opacity <= 0 || f.radius >= f.maxRadius) {
          flashes.splice(i, 1)
          continue
        }

        const gradient = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius)
        gradient.addColorStop(0, `rgba(255, 255, 255, ${f.opacity * fadeRatio * 0.55})`)
        gradient.addColorStop(0.5, `rgba(234, 179, 8, ${f.opacity * fadeRatio * 0.2})`)
        gradient.addColorStop(1, 'rgba(234, 179, 8, 0)')

        ctx.save()
        ctx.globalAlpha = fadeRatio
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.prevX = s.x
        s.prevY = s.y
        s.x += s.vx
        s.y += s.vy
        s.vy += 0.12
        s.vx *= 0.982
        s.opacity -= s.decay

        if (s.opacity <= 0) {
          sparks.splice(i, 1)
          continue
        }

        const alpha = s.opacity * fadeRatio

        ctx.save()
        ctx.globalAlpha = alpha * 0.65
        ctx.strokeStyle = s.color
        ctx.lineWidth = s.size * 0.55
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(s.prevX, s.prevY)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()

        ctx.globalAlpha = alpha
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size * 0.75, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      rafId = requestAnimationFrame(draw)
    }

    scheduleBurst(0, 2)
    rafId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  )
}

type RankingPositionEffectProps = {
  rankingPosition: number
}

export function RankingPositionEffect({ rankingPosition }: RankingPositionEffectProps) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!EFFECTS_ENABLED || prefersReducedMotion) return null

  const config = RANKING_POSITION_EFFECTS[rankingPosition]
  if (!config) return null

  if (config.type === 'fireworks') {
    return <FireworksCanvas />
  }

  return <FallingEmojiCanvas config={config} />
}
