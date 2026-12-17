/**
 * AsciiPortrait — samples a photo into a character grid on a canvas and
 * sweeps an ASCII rendering over the real image on hover or tap.
 *
 * Conveys: "rendered, not photographed" without hiding the face. A
 * monochrome liquid cursor warps the grid and leaves trailing droplets and
 * ripples; the photo returns when the interaction ends.
 */

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

/** Luminance ramp — dark → light. */
const RAMP = ' .,:;irsXA253hMHGS#9B&@'

type Props = {
  src: string
  alt: string
  className?: string
  cols?: number
}

type Droplet = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
}

type Ripple = { x: number; y: number; r: number; life: number; strength: number }

/**
 * Profile photo that converts into live ASCII art under the cursor.
 *
 * - the photo desaturates and dims
 * - a canvas renders the image as near-black ASCII characters
 * - a soft monochrome scan bar sweeps down through the character grid
 * - a liquid mercury cursor bends the grid and drops ripples in its wake
 */
export function AsciiPortrait({ src, alt, className = '', cols = 56 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const hoverRef = useRef(false)
  const pointerRef = useRef({ x: -999, y: -999 })
  const loopRef = useRef<() => void>(() => {})
  const visibleRef = useRef(true)
  const [loaded, setLoaded] = useState(false)
  const touch = useInteractive({ duration: 3400 })
  const isActive = touch.active
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    type Cell = { ch: string; r: number; g: number; b: number }
    let grid: Cell[][] = []
    let raf = 0
    let progress = 0
    let cellW = 6
    let cellH = 11
    let droplets: Droplet[] = []
    let ripples: Ripple[] = []
    const liquid = { x: -999, y: -999, init: false }
    let lastSpawn = { x: -999, y: -999 }
    let lastEmit = 0

    /**
     * Paint a single liquid-metal droplet: shadow, body, rim light and glint.
     * `angle` and `stretch` elongate it along its motion so it reads as fluid
     * rather than a perfect bubble.
     */
    const drawDrop = (
      cx: number,
      cy: number,
      radius: number,
      opacity: number,
      angle = 0,
      stretch = 1
    ) => {
      if (opacity <= 0.01 || radius <= 0.5) return
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      ctx.scale(stretch, 1 / Math.sqrt(stretch))

      const shadow = ctx.createRadialGradient(
        radius * 0.18,
        radius * 0.24,
        radius * 0.15,
        radius * 0.12,
        radius * 0.16,
        radius * 1.55
      )
      shadow.addColorStop(0, `rgba(0,0,0,${0.32 * opacity})`)
      shadow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = shadow
      ctx.beginPath()
      ctx.arc(radius * 0.12, radius * 0.16, radius * 1.55, 0, Math.PI * 2)
      ctx.fill()

      const body = ctx.createRadialGradient(
        -radius * 0.38,
        -radius * 0.44,
        radius * 0.06,
        0,
        0,
        radius
      )
      body.addColorStop(0, `rgba(255,255,255,${0.92 * opacity})`)
      body.addColorStop(0.2, `rgba(232,232,232,${0.42 * opacity})`)
      body.addColorStop(0.52, `rgba(148,148,148,${0.2 * opacity})`)
      body.addColorStop(0.8, `rgba(38,38,38,${0.35 * opacity})`)
      body.addColorStop(1, `rgba(12,12,12,${0.55 * opacity})`)
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.fill()

      // Reflected top-left rim and dark bottom-right edge give the drop volume.
      ctx.lineWidth = Math.max(1, radius * 0.055)
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * opacity})`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.86, Math.PI * 1.05, Math.PI * 1.55)
      ctx.stroke()
      ctx.strokeStyle = `rgba(0,0,0,${0.45 * opacity})`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.92, 0.05 * Math.PI, 0.55 * Math.PI)
      ctx.stroke()

      // Specular glint.
      ctx.fillStyle = `rgba(255,255,255,${0.88 * opacity})`
      ctx.beginPath()
      ctx.ellipse(
        -radius * 0.34,
        -radius * 0.38,
        radius * 0.2,
        radius * 0.09,
        -0.65,
        0,
        Math.PI * 2
      )
      ctx.fill()
      ctx.restore()
    }

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const w = rect.width
      const h = rect.height
      cellW = w / cols
      cellH = cellW * 1.62
      const rows = Math.max(1, Math.floor(h / cellH))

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
          const r = data[idx]
          const g = data[idx + 1]
          const b = data[idx + 2]
          // Boost contrast so the ASCII grid reads clearly
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          const boosted = Math.min(1, Math.max(0, (lum - 0.12) * 1.55))
          const ci = Math.min(RAMP.length - 1, Math.floor(boosted * RAMP.length))
          row.push({ ch: RAMP[ci], r, g, b })
        }
        grid.push(row)
      }
    }

    const draw = () => {
      if (!grid.length || !visibleRef.current) {
        raf = 0
        return
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.width / dpr
      const h = canvas.height / dpr
      const now = performance.now()

      // Ease the reveal — snap straight to the final frame when reduced.
      const target = hoverRef.current ? 1 : 0
      progress = reduced
        ? target
        : progress + (target - progress) * (hoverRef.current ? 0.09 : 0.14)
      const p = Math.min(1, Math.max(0, progress))

      ctx.clearRect(0, 0, w, h)
      ctx.font = `${cellH * 0.88}px 'JetBrains Mono', monospace`
      ctx.textBaseline = 'top'

      const totalRows = grid.length
      const sweep = p * (totalRows + 16)

      // Smooth the liquid head toward the real pointer.
      const px = pointerRef.current.x
      const py = pointerRef.current.y
      const pointerInside = px >= 0 && py >= 0
      let headVx = 0
      let headVy = 0
      if (pointerInside) {
        if (!liquid.init) {
          liquid.x = px
          liquid.y = py
          liquid.init = true
          lastSpawn = { x: px, y: py }
        } else {
          const prevX = liquid.x
          const prevY = liquid.y
          liquid.x += (px - liquid.x) * 0.24
          liquid.y += (py - liquid.y) * 0.24
          headVx = liquid.x - prevX
          headVy = liquid.y - prevY
        }
      } else {
        liquid.init = false
      }

      // Spawn ripples and trailing droplets as the head travels.
      if (!reduced && hoverRef.current && liquid.init && now - lastEmit > 45) {
        const moved = Math.hypot(liquid.x - lastSpawn.x, liquid.y - lastSpawn.y)
        if (moved > 14) {
          lastEmit = now
          const strength = Math.min(1.4, 0.55 + moved / 28)
          ripples.push({ x: liquid.x, y: liquid.y, r: 4, life: 1, strength })
          if (ripples.length > 7) ripples.shift()
          droplets.push({
            x: liquid.x + (Math.random() - 0.5) * 7,
            y: liquid.y + (Math.random() - 0.5) * 7,
            vx: (liquid.x - lastSpawn.x) * 0.08 + (Math.random() - 0.5) * 0.35,
            vy: (liquid.y - lastSpawn.y) * 0.08 + (Math.random() - 0.5) * 0.35,
            r: 5 + Math.random() * 6,
            life: 1,
          })
          if (droplets.length > 36) droplets.shift()
          lastSpawn = { x: liquid.x, y: liquid.y }
        }
      }

      // Advance and expire liquid particles.
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i]
        d.x += d.vx
        d.y += d.vy
        d.vx *= 0.94
        d.vy *= 0.94
        d.life -= 0.026
        if (d.life <= 0) droplets.splice(i, 1)
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.r += 1.4 + rp.strength * 1.7
        rp.life -= 0.022
        if (rp.life <= 0) ripples.splice(i, 1)
      }

      const liquidActive = !reduced && liquid.init && hoverRef.current

      // ---- Character grid, refracted by the liquid cursor and its ripples ----
      for (let y = 0; y < totalRows; y++) {
        const local = Math.min(1, Math.max(0, sweep - y))
        if (local <= 0) continue
        const row = grid[y]
        for (let x = 0; x < row.length; x++) {
          const cell = row[x]
          const jitter = ((x * 7 + y * 13) % 11) / 48
          const a = Math.min(1, local * (1 - jitter * 0.45))
          if (a <= 0.02) continue

          const glow = 1 - Math.min(1, Math.abs(y - sweep) / 11)
          const alpha = a * (0.22 + glow * 0.42)

          if (glow > 0.45) {
            // Leading edge of the sweep: a pale monochrome highlight.
            ctx.fillStyle = `rgba(236,236,236,${Math.min(1, alpha * 1.1)})`
          } else {
            // Collapse the source pixels into one near-black ink, using
            // luminance only to modulate alpha within that single hue.
            const lum = (cell.r * 0.299 + cell.g * 0.587 + cell.b * 0.114) / 255
            ctx.fillStyle = `rgba(11,11,11,${alpha * (0.45 + lum * 0.3)})`
          }

          let ox = 0
          let oy = 0
          if (liquidActive) {
            const bx = x * cellW + cellW * 0.5
            const by = y * cellH + cellH * 0.5

            // Liquid lens: smoothly pushes glyphs outward around the head.
            const lx = bx - liquid.x
            const ly = by - liquid.y
            const ld = Math.hypot(lx, ly)
            const lensR = 92
            if (ld < lensR && ld > 0.001) {
              const f = 1 - ld / lensR
              const push = f * f * 20
              ox += (lx / ld) * push
              oy += (ly / ld) * push
            }

            // Expanding ripples add a travelling wave to the glyph grid.
            for (let k = 0; k < ripples.length; k++) {
              const rp = ripples[k]
              const rx = bx - rp.x
              const ry = by - rp.y
              const rd = Math.hypot(rx, ry)
              if (rd < 0.001) continue
              const band = rd - rp.r
              if (Math.abs(band) > 22) continue
              const wave = Math.sin((band / 22) * Math.PI)
              const amp = 12 * rp.life * rp.strength * (1 - Math.min(1, rd / 240))
              ox += (rx / rd) * wave * amp
              oy += (ry / rd) * wave * amp
            }
          }

          ctx.fillText(cell.ch, x * cellW + ox, y * cellH + oy)
        }
      }

      // ---- Soft monochrome scan bar ----
      if (p > 0.005 && p < 0.995) {
        const grad = ctx.createLinearGradient(
          0,
          (sweep - 1.2) * cellH,
          0,
          (sweep + 1.8) * cellH
        )
        grad.addColorStop(0, 'rgba(255,255,255,0)')
        grad.addColorStop(0.5, 'rgba(255,255,255,0.22)')
        grad.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, (sweep - 1.2) * cellH, w, cellH * 3)
      }

      // ---- Monochrome liquid ripples ----
      if (!reduced) {
        for (let i = 0; i < ripples.length; i++) {
          const rp = ripples[i]
          const a = Math.max(0, rp.life) * 0.24
          ctx.lineWidth = 1
          ctx.strokeStyle = `rgba(255,255,255,${a})`
          ctx.beginPath()
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
          ctx.stroke()
          ctx.strokeStyle = `rgba(0,0,0,${a * 0.85})`
          ctx.beginPath()
          ctx.arc(rp.x + 1.4, rp.y + 1.4, rp.r + 1.6, 0, Math.PI * 2)
          ctx.stroke()
        }

        // ---- Trailing liquid droplets, stretched along their motion ----
        for (let i = 0; i < droplets.length; i++) {
          const d = droplets[i]
          const speed = Math.hypot(d.vx, d.vy)
          const angle = speed > 0.05 ? Math.atan2(d.vy, d.vx) : 0
          const stretch = 1 + Math.min(0.9, speed * 0.28)
          drawDrop(
            d.x,
            d.y,
            d.r * (0.55 + d.life * 0.45),
            d.life * 0.9,
            angle,
            stretch
          )
        }

        // ---- Liquid cursor head: teardrop lobe + stretched main drop ----
        if (liquidActive) {
          const wobble = Math.sin(now * 0.006) * 1.2
          const headSpeed = Math.hypot(headVx, headVy)
          const headAngle = headSpeed > 0.05 ? Math.atan2(headVy, headVx) : 0
          const headStretch = 1 + Math.min(0.4, headSpeed * 0.14)
          if (headSpeed > 0.25) {
            drawDrop(
              liquid.x - headVx * 2.2,
              liquid.y - headVy * 2.2,
              15 + wobble * 0.5,
              0.55 * p,
              headAngle,
              1.15
            )
          }
          drawDrop(liquid.x, liquid.y, 24 + wobble, 0.88 * p, headAngle, headStretch)
        }
      }

      // Keep running only while the effect is actually visible.
      if (
        !reduced &&
        (hoverRef.current ||
          progress > 0.012 ||
          droplets.length > 0 ||
          ripples.length > 0)
      ) {
        raf = requestAnimationFrame(draw)
      } else {
        raf = 0
      }
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    loopRef.current = kick

    const onLoad = () => {
      buildGrid()
      setLoaded(true)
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
  }, [reduced])

  // anime.js drives the cross-fade between photo and ASCII
  useEffect(() => {
    hoverRef.current = isActive
    loopRef.current()

    if (reduced) {
      const canvas = canvasRef.current
      if (canvas) canvas.style.opacity = isActive ? '1' : '0'
      return
    }

    let cancelled = false
    const run = async () => {
      const { animate } = await import('animejs')
      if (cancelled) return
      const canvas = canvasRef.current
      if (!canvas) return
      animate(canvas, {
        opacity: isActive ? 1 : 0,
        duration: isActive ? 700 : 550,
        ease: isActive ? 'outExpo' : 'inOutQuad',
      })
    }
    run()
    return () => {
      cancelled = true
    }
  }, [isActive, reduced])

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const handleLeave = () => {
    pointerRef.current = { x: -999, y: -999 }
  }

  return (
    <div
      {...touch.handlers}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`group relative overflow-hidden ${className}`}
      data-cursor="none"
    >
      <motion.img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        initial={{ filter: 'grayscale(0.1) contrast(1.05) brightness(0.96)' }}
        animate={{
          filter: isActive
            ? 'grayscale(1) contrast(1.6) brightness(0.4)'
            : 'grayscale(0.1) contrast(1.05) brightness(0.96)',
        }}
        transition={
          reduced ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
        }
        className="h-full w-full object-cover"
      />

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />

      {/* CRT scanlines */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isActive ? 1 : 0,
          background:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.26) 0px, rgba(0,0,0,0.26) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* Corner brackets */}
      <div className="pointer-events-none absolute inset-3">
        {[
          'left-0 top-0 border-l-2 border-t-2',
          'right-0 top-0 border-r-2 border-t-2',
          'left-0 bottom-0 border-l-2 border-b-2',
          'right-0 bottom-0 border-r-2 border-b-2',
        ].map((c) => (
          <span
            key={c}
            className={`absolute h-5 w-5 border-black/50 transition-all duration-500 ${c}`}
            style={{ opacity: isActive ? 1 : 0 }}
          />
        ))}
      </div>

      {/* Hover readout */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-3 transition-opacity duration-400"
        style={{ opacity: isActive ? 1 : 0 }}
      >
        <span className="ascii rounded-md border border-black/45 bg-[#f6f3e7]/90 px-2 py-1 text-[9px] text-[#0b0b0b] backdrop-blur-sm">
          ▓▒░ ASCII MODE ░▒▓
        </span>
        <span className="ascii rounded-md border border-black/30 bg-[#f6f3e7]/90 px-2 py-1 text-[9px] text-[#0b0b0b] backdrop-blur-sm">
          {loaded ? 'rend 60fps' : 'load'}
        </span>
      </div>
    </div>
  )
}
