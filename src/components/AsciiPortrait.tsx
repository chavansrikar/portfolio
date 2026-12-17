/**
 * AsciiPortrait — a portrait with a cursor-local monochrome ASCII spotlight.
 *
 * Conveys: the photo stays a photo; only the small patch under the pointer
 * dissolves into animated monochrome characters. The cream spotlight and
 * near-black glyphs keep the effect single-ink and local, so the face and
 * the rest of the portrait are never replaced.
 */

import { useEffect, useRef } from 'react'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

/** Luminance ramp — sparse → dense ink. */
const RAMP = ' .,:;irsXA253hMHGS#9B&@'
/** Glyphs that briefly flicker inside the spotlight for motion. */
const GLITCH = '01<>/*+-=░▒▓█▄▀¦╱╲╳'

type Props = {
  src: string
  alt: string
  className?: string
  cols?: number
}

type Cell = { ch: string; density: number }
type Point = { x: number; y: number }

function hash(x: number, y: number, t: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + t * 37.719) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Profile photo with a localized ASCII lens.
 *
 * - The photograph stays in colour and untouched.
 * - Wherever the pointer moves, a small cream disc opens around it and
 *   renders the sampled image as black-only ASCII characters.
 * - Glyphs shimmer and flicker inside that disc only; leaving the portrait
 *   fades the disc away.
 */
export function AsciiPortrait({ src, alt, className = '', cols = 48 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const pointerRef = useRef<Point>({ x: -999, y: -999 })
  const activeRef = useRef(false)
  const loopRef = useRef<() => void>(() => {})
  const visibleRef = useRef(true)
  const reduced = usePrefersReducedMotion()
  const touch = useInteractive({ duration: 3400 })
  const isActive = touch.active

  useEffect(() => {
    activeRef.current = isActive
    loopRef.current()
  }, [isActive])

  useEffect(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let grid: Cell[][] = []
    let raf = 0
    let last = 0
    let progress = 0
    let cellW = 6
    let cellH = 10
    let width = 1
    let height = 1
    let radius = 88

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cellW = width / cols
      cellH = cellW * 1.62
      radius = Math.min(124, Math.max(72, width * 0.3))
      const rows = Math.max(1, Math.floor(height / cellH))

      const off = document.createElement('canvas')
      off.width = cols
      off.height = rows
      const octx = off.getContext('2d')
      if (!octx) return
      octx.drawImage(img, 0, 0, cols, rows)

      const data = octx.getImageData(0, 0, cols, rows).data
      grid = []
      for (let y = 0; y < rows; y++) {
        const row: Cell[] = []
        for (let x = 0; x < cols; x++) {
          const idx = (y * cols + x) * 4
          const lum =
            (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
          // Boost contrast, then invert so dark pixels print dense ink.
          const boosted = Math.min(1, Math.max(0, (lum - 0.08) * 1.35))
          const density = 1 - boosted
          const ci = Math.min(RAMP.length - 1, Math.floor(density * RAMP.length))
          row.push({ ch: RAMP[ci], density })
        }
        grid.push(row)
      }
    }

    const renderFrame = (time: number, snap: boolean) => {
      const p = pointerRef.current
      const valid = p.x >= 0 && p.y >= 0 && p.x <= width && p.y <= height
      const target = activeRef.current && valid && grid.length ? 1 : 0

      if (snap) progress = target
      else progress += (target - progress) * (target ? 0.16 : 0.22)

      ctx.clearRect(0, 0, width, height)
      if (progress <= 0.012 || !grid.length || !valid) return

      const pr = radius * Math.min(1, progress)
      const { x: px, y: py } = p

      // Cream spotlight disc — the photo dissolves into paper here.
      const bg = ctx.createRadialGradient(px, py, 0, px, py, pr)
      bg.addColorStop(0, `rgba(246,243,231,${0.95 * progress})`)
      bg.addColorStop(0.72, `rgba(246,243,231,${0.88 * progress})`)
      bg.addColorStop(1, 'rgba(246,243,231,0)')
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.arc(px, py, pr, 0, Math.PI * 2)
      ctx.fill()

      // Monochrome ASCII glyphs only inside the spotlight.
      ctx.font = `${cellH * 0.92}px 'JetBrains Mono', monospace`
      ctx.textBaseline = 'top'
      ctx.textAlign = 'center'

      const x0 = Math.max(0, Math.floor((px - pr) / cellW))
      const x1 = Math.min(cols - 1, Math.ceil((px + pr) / cellW))
      const y0 = Math.max(0, Math.floor((py - pr) / cellH))
      const y1 = Math.min(grid.length - 1, Math.ceil((py + pr) / cellH))
      const bucket = Math.floor(time / 110)

      for (let y = y0; y <= y1; y++) {
        const row = grid[y]
        for (let x = x0; x <= x1; x++) {
          const cx = (x + 0.5) * cellW
          const cy = (y + 0.5) * cellH
          const d = Math.hypot(cx - px, cy - py)
          if (d > pr) continue
          const falloff = 1 - d / pr
          const cell = row[x]
          if (!cell) continue

          // Flicker a small subset of glyphs and shimmer alpha slightly so
          // the patch feels alive without turning into noise.
          let ch = cell.ch
          const flicker = hash(x, y, bucket)
          if (flicker > 0.86) {
            ch = GLITCH[Math.floor(hash(y, x, bucket + 7) * GLITCH.length)]
          }
          const shimmer = 0.86 + 0.14 * Math.sin(time / 150 + (x + y) * 0.7)
          const alpha =
            Math.min(1, progress) * (0.28 + falloff * 0.68) * shimmer * (0.55 + cell.density * 0.45)

          if (ch !== ' ' && alpha > 0.025) {
            ctx.fillStyle = `rgba(11,11,11,${alpha.toFixed(3)})`
            ctx.fillText(ch, cx, cy - cellH * 0.5)
          }
        }
      }

      // A quiet ink edge hints at the lens boundary.
      ctx.strokeStyle = `rgba(11,11,11,${(0.16 * progress * Math.min(1, progress * 1.6)).toFixed(3)})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(px, py, pr - 0.5, 0, Math.PI * 2)
      ctx.stroke()
    }

    const shouldRun = () => activeRef.current || progress > 0.015

    const frame = (time: number) => {
      raf = 0
      if (!visibleRef.current) return
      // ~20fps is plenty for typewriter-style motion and keeps the loop cheap.
      if (time - last < 48) {
        raf = requestAnimationFrame(frame)
        return
      }
      last = time
      renderFrame(time, false)
      if (shouldRun()) raf = requestAnimationFrame(frame)
    }

    const kick = () => {
      if (reduced) {
        renderFrame(performance.now(), true)
        return
      }
      if (!raf && visibleRef.current) raf = requestAnimationFrame(frame)
    }
    loopRef.current = kick

    const onLoad = () => {
      buildGrid()
      kick()
    }
    const onResize = () => {
      if (img.complete && img.naturalWidth > 0) {
        buildGrid()
        kick()
      }
    }

    if (img.complete && img.naturalWidth > 0) onLoad()
    else img.addEventListener('load', onLoad)
    window.addEventListener('resize', onResize)
    kick()

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
        if (entry.isIntersecting) kick()
      },
      { threshold: 0.01 }
    )
    io.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      io.disconnect()
      img.removeEventListener('load', onLoad)
      window.removeEventListener('resize', onResize)
    }
  }, [cols, reduced])

  const updatePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    if (activeRef.current) loopRef.current()
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    touch.handlers.onPointerDown(e)
    updatePointer(e)
  }

  return (
    <div
      {...touch.handlers}
      onPointerDown={handlePointerDown}
      onPointerMove={updatePointer}
      className={`group relative select-none overflow-hidden ${className}`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="h-full w-full object-cover"
      />

      <canvas
        ref={canvasRef}
        data-testid="profile-ascii-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  )
}
