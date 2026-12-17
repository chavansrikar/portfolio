/**
 * LiquidPortrait — the profile photo stays natural; hovering (or tapping)
 * puts a realistic monochrome liquid lens around the cursor.
 *
 * Conveys: a real person behind the work, with a tactile, physical hover
 * instead of a full-photo effect. A canvas paints a magnified, glassy
 * droplet at the pointer with trailing liquid droplets and soft ripples;
 * the photo itself is never dimmed, desaturated or covered in text.
 */

import { useEffect, useRef } from 'react'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  src: string
  alt: string
  className?: string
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
 * Profile portrait with a realistic monochrome liquid cursor.
 *
 * - the photo remains untouched
 * - a glossy liquid lens magnifies/refracts the portrait around the cursor
 * - smaller stretched droplets trail behind with soft surface ripples
 */
export function LiquidPortrait({ src, alt, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const pointerRef = useRef({ x: -999, y: -999 })
  const hoverRef = useRef(false)
  const loopRef = useRef<() => void>(() => {})
  const visibleRef = useRef(true)
  const touch = useInteractive({ duration: 3400 })
  const isActive = touch.active
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let size = { w: 0, h: 0 }
    let droplets: Droplet[] = []
    let ripples: Ripple[] = []
    const liquid = { x: -999, y: -999, init: false }
    let lastSpawn = { x: -999, y: -999 }
    let lastEmit = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      size = { w: rect.width, h: rect.height }
    }

    /** Match the `object-cover` crop of the underlying `<img>`. */
    const coverRect = () => {
      const scale = Math.max(size.w / img.naturalWidth, size.h / img.naturalHeight)
      const dw = img.naturalWidth * scale
      const dh = img.naturalHeight * scale
      return { dx: (size.w - dw) / 2, dy: (size.h - dh) / 2, dw, dh }
    }

    /**
     * Paint one liquid blob: soft contact shadow, a magnified/refracted crop
     * of the portrait inside the blob, then a glassy monochrome rim + glint.
     */
    const drawBlob = (
      cx: number,
      cy: number,
      radius: number,
      opacity: number,
      angle: number,
      stretch: number,
      zoom: number
    ) => {
      if (opacity <= 0.01 || radius <= 0.5) return
      const squash = 1 / Math.sqrt(stretch)
      const c = coverRect()

      // Soft shadow under the liquid.
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      ctx.scale(stretch, squash)
      const shadow = ctx.createRadialGradient(
        radius * 0.18,
        radius * 0.24,
        radius * 0.2,
        radius * 0.12,
        radius * 0.16,
        radius * 1.5
      )
      shadow.addColorStop(0, `rgba(0,0,0,${0.28 * opacity})`)
      shadow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = shadow
      ctx.beginPath()
      ctx.arc(radius * 0.1, radius * 0.14, radius * 1.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // Refraction: clip to the blob, then draw the portrait magnified about
      // the cursor so the liquid reads as a real lens.
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(cx, cy, radius * stretch, radius * squash, angle, 0, Math.PI * 2)
      ctx.clip()
      ctx.translate(cx, cy)
      ctx.scale(zoom, zoom)
      ctx.translate(-cx, -cy)
      ctx.drawImage(img, c.dx, c.dy, c.dw, c.dh)
      ctx.restore()

      // Glassy monochrome overlay: tint, rim light, dark edge, specular glint.
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      ctx.scale(stretch, squash)
      const tint = ctx.createRadialGradient(
        -radius * 0.38,
        -radius * 0.44,
        radius * 0.05,
        0,
        0,
        radius
      )
      tint.addColorStop(0, `rgba(255,255,255,${0.42 * opacity})`)
      tint.addColorStop(0.28, `rgba(235,235,235,${0.14 * opacity})`)
      tint.addColorStop(0.62, `rgba(150,150,150,${0.06 * opacity})`)
      tint.addColorStop(0.88, `rgba(30,30,30,${0.14 * opacity})`)
      tint.addColorStop(1, `rgba(0,0,0,${0.28 * opacity})`)
      ctx.fillStyle = tint
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.fill()

      ctx.lineWidth = Math.max(1, radius * 0.05)
      ctx.strokeStyle = `rgba(255,255,255,${0.62 * opacity})`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.9, Math.PI * 1.04, Math.PI * 1.52)
      ctx.stroke()
      ctx.strokeStyle = `rgba(0,0,0,${0.35 * opacity})`
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.94, 0.05 * Math.PI, 0.55 * Math.PI)
      ctx.stroke()

      ctx.fillStyle = `rgba(255,255,255,${0.8 * opacity})`
      ctx.beginPath()
      ctx.ellipse(
        -radius * 0.32,
        -radius * 0.36,
        radius * 0.22,
        radius * 0.09,
        -0.65,
        0,
        Math.PI * 2
      )
      ctx.fill()
      ctx.fillStyle = `rgba(255,255,255,${0.45 * opacity})`
      ctx.beginPath()
      ctx.arc(radius * 0.28, radius * 0.34, Math.max(1, radius * 0.055), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const draw = () => {
      if (!visibleRef.current || !size.w || !size.h) {
        raf = 0
        return
      }
      if (reduced || !img.complete || !img.naturalWidth) {
        ctx.clearRect(0, 0, size.w, size.h)
        raf = 0
        return
      }

      const now = performance.now()
      ctx.clearRect(0, 0, size.w, size.h)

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
      if (hoverRef.current && liquid.init && now - lastEmit > 55) {
        const moved = Math.hypot(liquid.x - lastSpawn.x, liquid.y - lastSpawn.y)
        if (moved > 14) {
          lastEmit = now
          const strength = Math.min(1.4, 0.55 + moved / 28)
          ripples.push({ x: liquid.x, y: liquid.y, r: 6, life: 1, strength })
          if (ripples.length > 6) ripples.shift()
          droplets.push({
            x: liquid.x + (Math.random() - 0.5) * 7,
            y: liquid.y + (Math.random() - 0.5) * 7,
            vx: (liquid.x - lastSpawn.x) * 0.08 + (Math.random() - 0.5) * 0.35,
            vy: (liquid.y - lastSpawn.y) * 0.08 + (Math.random() - 0.5) * 0.35,
            r: 5 + Math.random() * 7,
            life: 1,
          })
          if (droplets.length > 26) droplets.shift()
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
        rp.life -= 0.024
        if (rp.life <= 0) ripples.splice(i, 1)
      }

      // Soft water-surface ripples under the droplets.
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i]
        const a = Math.max(0, rp.life) * 0.22
        ctx.lineWidth = 1.1
        ctx.strokeStyle = `rgba(255,255,255,${a})`
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = `rgba(0,0,0,${a * 0.85})`
        ctx.beginPath()
        ctx.arc(rp.x + 1.4, rp.y + 1.4, rp.r + 1.6, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Trailing liquid droplets, stretched along their motion.
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i]
        const speed = Math.hypot(d.vx, d.vy)
        const angle = speed > 0.05 ? Math.atan2(d.vy, d.vx) : 0
        const stretch = 1 + Math.min(0.9, speed * 0.28)
        drawBlob(
          d.x,
          d.y,
          d.r * (0.55 + d.life * 0.45),
          d.life * 0.92,
          angle,
          stretch,
          1.3
        )
      }

      // Liquid cursor head: small trailing lobe + main magnifying drop.
      const liquidActive = liquid.init && hoverRef.current
      if (liquidActive) {
        const wobble = Math.sin(now * 0.006) * 1.2
        const headSpeed = Math.hypot(headVx, headVy)
        const headAngle =
          headSpeed > 0.05 ? Math.atan2(headVy, headVx) : Math.sin(now * 0.0015) * 0.12
        const headStretch = 1 + Math.min(0.38, headSpeed * 0.13)
        if (headSpeed > 0.25) {
          drawBlob(
            liquid.x - headVx * 2.2,
            liquid.y - headVy * 2.2,
            21 + wobble * 0.5,
            0.6,
            headAngle,
            1.15,
            1.22
          )
        }
        drawBlob(
          liquid.x,
          liquid.y,
          36 + wobble,
          0.95,
          headAngle,
          headStretch,
          1.22
        )
      }

      // Keep running only while the effect is actually visible.
      if (hoverRef.current || droplets.length > 0 || ripples.length > 0) {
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
      resize()
      kick()
    }
    const onResize = () => {
      resize()
      kick()
    }

    resize()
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

  // Use a ref for hover state so the animation loop can read it without restarting.
  useEffect(() => {
    hoverRef.current = isActive
    loopRef.current()
  }, [isActive])

  const updatePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointer(e)
    touch.handlers.onPointerEnter(e)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointer(e)
  }

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      pointerRef.current = { x: -999, y: -999 }
    }
    touch.handlers.onPointerLeave(e)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    updatePointer(e)
    touch.handlers.onPointerDown(e)
  }

  return (
    <div
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onClick={touch.handlers.onClick}
      className={`group relative overflow-hidden ${className}`}
      data-cursor="none"
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="h-full w-full select-none object-cover"
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200 ${
          isActive ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
