/**
 * LiquidPortrait — the profile photo stays natural; hovering (or tapping)
 * puts a realistic monochrome liquid lens around the cursor.
 *
 * Conveys: a real person behind the work, with a tactile, physical hover
 * instead of a full-photo effect. A canvas paints a glassy bubble lens that
 * drifts around the pointer while smaller bubbles float freely across the
 * portrait; the photo is never dimmed, desaturated or covered in text.
 */

import { useEffect, useRef } from 'react'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  src: string
  alt: string
  className?: string
}

type Bubble = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
  phase: number
  wobble: number
}

/**
 * Profile portrait with a realistic monochrome liquid cursor.
 *
 * - the photo remains untouched
 * - a glossy bubble lens magnifies/refracts the portrait and drifts around the cursor
 * - small bubbles float independently across the portrait while hovered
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
    const bubbles: Bubble[] = []
    const liquid = { x: -999, y: -999, init: false }
    let lastBubble = 0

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
      shadow.addColorStop(0, `rgba(0,0,0,${0.18 * opacity})`)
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

      // Smooth the bubble lens toward the real pointer with a gentle float,
      // so it drifts around the cursor instead of sitting on it rigidly.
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
          lastBubble = now - 180
        } else {
          const prevX = liquid.x
          const prevY = liquid.y
          const driftX = Math.sin(now * 0.0021) * 5
          const driftY = Math.cos(now * 0.0017) * 4
          liquid.x += (px + driftX - liquid.x) * 0.11
          liquid.y += (py + driftY - liquid.y) * 0.11
          headVx = liquid.x - prevX
          headVy = liquid.y - prevY
        }
      } else {
        liquid.init = false
      }

      // While hovered, bubbles keep appearing across the portrait and
      // drifting slowly upward like bubbles in water — not radiating from
      // the cursor.
      if (hoverRef.current && now - lastBubble > 300 && bubbles.length < 8) {
        lastBubble = now
        bubbles.push({
          x: size.w * (0.08 + Math.random() * 0.84),
          y: size.h * (0.32 + Math.random() * 0.64),
          vx: (Math.random() - 0.5) * 0.24,
          vy: -0.12 - Math.random() * 0.24,
          r: 5 + Math.random() * 11,
          life: 1,
          phase: Math.random() * Math.PI * 2,
          wobble: 0.18 + Math.random() * 0.34,
        })
      }

      // Let bubbles drift upward with a lazy sideways wobble, then fade out.
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        const t = now * 0.0014
        b.x += b.vx + Math.sin(t + b.phase) * b.wobble
        b.y += b.vy + Math.cos(t * 0.8 + b.phase * 1.3) * b.wobble * 0.4
        b.vx *= 0.996
        b.vy *= 0.996
        b.life -= 0.0044
        if (
          b.life <= 0 ||
          b.x < -24 ||
          b.x > size.w + 24 ||
          b.y < -24 ||
          b.y > size.h + 24
        ) {
          bubbles.splice(i, 1)
        }
      }

      // Drifting bubbles, each refracting the portrait through its own lens.
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i]
        const elapsed = 1 - b.life
        const fade = Math.min(1, elapsed * 10) * Math.min(1, b.life * 2.6)
        const bob = Math.sin(now * 0.003 + b.phase) * 0.09
        drawBlob(
          b.x,
          b.y,
          b.r * (0.78 + b.life * 0.22),
          fade * 0.82,
          0,
          1 + bob,
          1.34
        )
      }

      // The main bubble lens drifting around the cursor.
      const liquidActive = liquid.init && hoverRef.current
      if (liquidActive) {
        const wobble = Math.sin(now * 0.005) * 1.6
        const breath = 1 + Math.sin(now * 0.004) * 0.045
        const headSpeed = Math.hypot(headVx, headVy)
        const headAngle =
          headSpeed > 0.05 ? Math.atan2(headVy, headVx) : Math.sin(now * 0.0015) * 0.12
        const headStretch = breath + Math.min(0.32, headSpeed * 0.12)
        drawBlob(
          liquid.x,
          liquid.y,
          35 + wobble,
          0.92,
          headAngle,
          headStretch,
          1.22
        )
      }

      // Keep running only while the effect is actually visible.
      if (hoverRef.current || bubbles.length > 0) {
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
