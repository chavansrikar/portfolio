/**
 * NovaPortrait — the profile photo stays natural at rest; hovering (or
 * tapping) turns it into a living galaxy of light.
 *
 * Conveys: a real person behind the work with a playful, high-craft signature
 * moment. A canvas samples the portrait into thousands of colored star
 * particles. Around the pointer they bend into a spiraling accretion disk
 * circling a tiny newborn star; the rest of the portrait shimmers like
 * stardust. Clicking fires a brief supernova, and when the pointer leaves
 * every particle unwinds home and fades back to the untouched photo.
 */

import { useEffect, useRef } from 'react'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  src: string
  alt: string
  className?: string
  /**
   * Performance tier. `current` is the shipped loop; `optimized` is the
   * review candidate — 30fps, a lighter star grid and cached gradient sprites.
   * The main portfolio keeps the default until the preview is approved.
   */
  quality?: 'current' | 'optimized'
}

/** Accretion ribbon geometry shared by both quality tiers. */
const RIBBONS: Array<[number, number, number, number, number, number]> = [
  [27, 11, 2.2, 1.9, 2.4, 0],
  [42, 18, 1.8, -1.2, 1.9, 2.2],
  [58, 26, 1.5, 0.8, 1.6, 4.1],
]

/** Supersampling for the cached gradient sprites in optimized mode. */
const CACHE_SCALE = 2

type Particle = {
  /** Normalised home position inside the portrait (0..1). */
  u: number
  v: number
  sprite: HTMLCanvasElement
  size: number
  phase: number
  twinkle: number
  /** Accumulated angular swirl around the pointer; unwinds back to 0. */
  angle: number
  /** Cached geometry relative to the pointer centre, refreshed only when it moves. */
  dist: number
  theta: number
  omega: number
  near: number
  eye: number
}

const SAMPLE_W = 96
const SAMPLE_H = 128
const SPRITE_SIZE = 24
const TAU = Math.PI * 2

/** Deterministic PRNG so every load produces the same galaxy. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h: number
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h / 6, s, l]
}

function hueToRgb(p: number, q: number, t: number) {
  let x = t
  if (x < 0) x += 1
  if (x > 1) x -= 1
  if (x < 1 / 6) return p + (q - p) * 6 * x
  if (x < 1 / 2) return q
  if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
  return p
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360 / 360
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [
    Math.round(hueToRgb(p, q, hue + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, hue) * 255),
    Math.round(hueToRgb(p, q, hue - 1 / 3) * 255),
  ]
}

const AURORA: Array<[number, [number, number, number]]> = [
  [0, [34, 211, 238]],
  [0.25, [99, 102, 241]],
  [0.5, [217, 70, 239]],
  [0.74, [251, 146, 60]],
  [1, [34, 211, 238]],
]

function aurora(t: number): [number, number, number] {
  const x = ((t % 1) + 1) % 1
  for (let i = 0; i < AURORA.length - 1; i++) {
    const [a, ca] = AURORA[i]
    const [b, cb] = AURORA[i + 1]
    if (x >= a && x <= b) {
      const f = (x - a) / (b - a)
      return [
        Math.round(ca[0] + (cb[0] - ca[0]) * f),
        Math.round(ca[1] + (cb[1] - ca[1]) * f),
        Math.round(ca[2] + (cb[2] - ca[2]) * f),
      ]
    }
  }
  return AURORA[0][1]
}

/**
 * Lift one sampled portrait pixel into a luminous cosmic color while keeping
 * its identity: warm skin becomes gold, the blue shirt becomes electric
 * azure, dark hair becomes violet dust and the neutral backdrop turns into an
 * iridescent aurora.
 */
function boostColor(
  r: number,
  g: number,
  b: number,
  u: number,
  v: number
): [number, number, number] {
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  const [h, s] = rgbToHsl(r / 255, g / 255, b / 255)
  const hue = h * 360

  if (lum < 0.28) {
    return hslToRgb(244 + (u - 0.5) * 28, 0.84, 0.56 + (v - 0.5) * 0.12)
  }
  if (s < 0.22 && lum > 0.62) {
    return aurora(u * 0.78 + v * 0.66 + 0.08)
  }
  if (hue > 175 && hue < 270) {
    return hslToRgb(194 + (hue - 175) * 0.3, 0.88, 0.6)
  }
  if (hue < 66 || hue > 328) {
    const warm = 16 + Math.min(26, Math.max(0, (hue - 4) * 0.45))
    const light = Math.min(0.7, Math.max(0.53, 0.52 + lum * 0.25))
    return hslToRgb(warm, 0.94, light)
  }
  return hslToRgb(hue, 0.86, 0.6)
}

/** Small pre-rendered glow sprite shared by all particles of one color. */
function makeSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const sprite = document.createElement('canvas')
  sprite.width = SPRITE_SIZE
  sprite.height = SPRITE_SIZE
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite
  const c = SPRITE_SIZE / 2
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c)
  const hi = (v: number) => Math.min(255, v + 72)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.16, `rgba(${hi(r)},${hi(g)},${hi(b)},0.98)`)
  grad.addColorStop(0.34, `rgba(${r},${g},${b},0.86)`)
  grad.addColorStop(0.62, `rgba(${r},${g},${b},0.28)`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
  return sprite
}

/** Cached newborn-star halo for the optimized tier (drawn at 128×pulse). */
function makeHaloCache(): HTMLCanvasElement {
  const radius = 64
  const sprite = document.createElement('canvas')
  sprite.width = radius * 2 * CACHE_SCALE
  sprite.height = radius * 2 * CACHE_SCALE
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite
  ctx.scale(CACHE_SCALE, CACHE_SCALE)
  const halo = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius)
  halo.addColorStop(0, 'rgba(255,255,255,0.95)')
  halo.addColorStop(0.14, 'rgba(255,226,160,0.62)')
  halo.addColorStop(0.38, 'rgba(163,108,255,0.22)')
  halo.addColorStop(1, 'rgba(90,70,255,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, radius * 2, radius * 2)
  return sprite
}

/** Cached supernova flash for the optimized tier. */
function makeFlashCache(): HTMLCanvasElement {
  const radius = 150
  const sprite = document.createElement('canvas')
  sprite.width = radius * 2 * CACHE_SCALE
  sprite.height = radius * 2 * CACHE_SCALE
  const ctx = sprite.getContext('2d')
  if (!ctx) {
    sprite.width = radius * 2
    sprite.height = radius * 2
    return sprite
  }
  ctx.scale(CACHE_SCALE, CACHE_SCALE)
  const flash = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius)
  flash.addColorStop(0, 'rgba(255,255,255,0.6)')
  flash.addColorStop(0.28, 'rgba(190,160,255,0.32)')
  flash.addColorStop(1, 'rgba(110,80,255,0)')
  ctx.fillStyle = flash
  ctx.fillRect(0, 0, radius * 2, radius * 2)
  return sprite
}

/** Cached background darkening behind the star for the optimized tier. */
function makeDepthCache(radius: number): HTMLCanvasElement {
  const sprite = document.createElement('canvas')
  sprite.width = Math.max(2, Math.ceil(radius * 2 * CACHE_SCALE))
  sprite.height = Math.max(2, Math.ceil(radius * 2 * CACHE_SCALE))
  const ctx = sprite.getContext('2d')
  if (!ctx) return sprite
  ctx.scale(CACHE_SCALE, CACHE_SCALE)
  const depth = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius)
  depth.addColorStop(0, 'rgba(10,8,34,0.13)')
  depth.addColorStop(0.42, 'rgba(17,11,48,0.08)')
  depth.addColorStop(1, 'rgba(17,11,48,0)')
  ctx.fillStyle = depth
  ctx.fillRect(0, 0, radius * 2, radius * 2)
  return sprite
}

/**
 * Cached accretion ribbon: gradient, arc and round caps are drawn once at
 * t = 0; the per-frame loop only rotates and blits the sprite.
 */
function makeRibbonCache(
  rx: number,
  ry: number,
  lw: number,
  span: number,
  offset: number
): { canvas: HTMLCanvasElement; radius: number } {
  const radius = rx + lw + 4
  const sprite = document.createElement('canvas')
  sprite.width = Math.ceil(radius * 2 * CACHE_SCALE)
  sprite.height = Math.ceil(radius * 2 * CACHE_SCALE)
  const ctx = sprite.getContext('2d')
  if (!ctx) return { canvas: sprite, radius }
  ctx.scale(CACHE_SCALE, CACHE_SCALE)
  ctx.translate(radius, radius)
  const conic = ctx.createConicGradient(offset, 0, 0)
  conic.addColorStop(0, 'rgba(56,225,255,0.9)')
  conic.addColorStop(0.33, 'rgba(139,108,255,0.9)')
  conic.addColorStop(0.66, 'rgba(255,92,214,0.9)')
  conic.addColorStop(1, 'rgba(56,225,255,0.9)')
  ctx.strokeStyle = conic
  ctx.lineWidth = lw
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, offset, offset + span)
  ctx.stroke()
  return { canvas: sprite, radius }
}

/**
 * Profile portrait with a particle-galaxy hover.
 *
 * - at rest the untouched `<img>` is all you see
 * - hovering turns its pixels into stardust that swirls around a newborn star
 * - clicking fires a brief supernova impulse through the galaxy
 * - leaving unwinds every particle home and fades the canvas away
 */
export function NovaPortrait({ src, alt, className = '', quality = 'current' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const pointerRef = useRef({ x: -999, y: -999 })
  const hoverRef = useRef(false)
  const burstRef = useRef(false)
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

    const optimized = quality === 'optimized'
    // Pre-render gradients once for the optimized tier; the current tier
    // keeps the original per-frame gradients so the preview is an honest A/B.
    const haloCache = optimized && !reduced ? makeHaloCache() : null
    const flashCache = optimized && !reduced ? makeFlashCache() : null
    const ribbonCaches =
      optimized && !reduced
        ? RIBBONS.map(([rx, ry, lw, speed, span, offset]) => ({
            ...makeRibbonCache(rx, ry, lw, span, offset),
            speed,
          }))
        : []
    let depthCache: HTMLCanvasElement | null = null
    let depthRadius = 0

    let raf = 0
    let size = { w: 0, h: 0 }
    let particles: Particle[] = []
    let ready = false
    const center = { x: -999, y: -999, init: false }
    const burstPos = { x: -999, y: -999 }
    let energy = 0
    let burst = 0
    let last = 0
    let lastPaint = 0

    // One 30fps gate (~32ms) for the optimized tier; the current tier keeps
    // uncapped requestAnimationFrame.
    const MIN_PAINT_MS = 32

    // Geometry relative to the pointer centre is cached so a steady hover
    // skips thousands of sqrt/atan2/exp calls per frame.
    let geoReady = false
    let geoW = -1
    let geoH = -1
    let geoCx = NaN
    let geoCY = NaN
    const updateGeometry = (w: number, h: number, cx: number, cy: number) => {
      if (
        geoReady &&
        geoW === w &&
        geoH === h &&
        Math.abs(cx - geoCx) < 0.15 &&
        Math.abs(cy - geoCY) < 0.15
      ) {
        return
      }
      geoReady = true
      geoW = w
      geoH = h
      geoCx = cx
      geoCY = cy
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const dx = p.u * w - cx
        const dy = p.v * h - cy
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.0001
        const q = dist / 48
        const n = dist / 96
        p.dist = dist
        p.theta = Math.atan2(dy, dx)
        p.omega = 0.1 + 3.1 / (1 + q * Math.sqrt(q))
        p.near = 1 / (1 + n * n)
        p.eye = Math.exp(-(dist * dist) / (34 * 34))
      }
    }

    // Phones render a lighter field at a lower pixel ratio; desktop keeps the
    // full stardust density. The optimized tier steps both down one notch:
    // 28×38 (~1,000 stars) on phones and 32×44 (~1,300) on desktop.
    const compact =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    const cols = optimized ? (compact ? 28 : 32) : compact ? 40 : 46
    const rows = optimized ? (compact ? 38 : 44) : compact ? 54 : 61
    const dprCap = optimized ? (compact ? 1 : 1.25) : compact ? 1.25 : 1.5

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      if (size.w === rect.width && size.h === rect.height && canvas.width > 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      size = { w: rect.width, h: rect.height }
    }

    /** Sample the portrait once into a field of colored stardust. */
    const buildParticles = () => {
      if (ready || reduced || !img.naturalWidth) return
      const off = document.createElement('canvas')
      off.width = SAMPLE_W
      off.height = SAMPLE_H
      const octx = off.getContext('2d', { willReadFrequently: true })
      if (!octx) return
      // The portrait asset is 3:4, matching the card crop exactly.
      octx.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H)
      let data: Uint8ClampedArray
      try {
        data = octx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data
      } catch {
        return // tainted canvas (should not happen for same-origin assets)
      }

      const rng = mulberry32(20261217)
      const sprites = new Map<number, HTMLCanvasElement>()
      const next: Particle[] = []
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          if (rng() < 0.035) continue
          const u = (gx + 0.5 + (rng() - 0.5) * 0.55) / cols
          const v = (gy + 0.5 + (rng() - 0.5) * 0.55) / rows
          const sx = Math.max(0, Math.min(SAMPLE_W - 1, Math.floor(u * SAMPLE_W)))
          const sy = Math.max(0, Math.min(SAMPLE_H - 1, Math.floor(v * SAMPLE_H)))
          const idx = (sy * SAMPLE_W + sx) * 4
          const [r, g, b] = boostColor(data[idx], data[idx + 1], data[idx + 2], u, v)
          // Quantise so nearby pixels share one cached glow sprite.
          const qr = (r >> 3) << 3
          const qg = (g >> 3) << 3
          const qb = (b >> 3) << 3
          const key = (qr << 16) | (qg << 8) | qb
          let sprite = sprites.get(key)
          if (!sprite) {
            sprite = makeSprite(qr, qg, qb)
            sprites.set(key, sprite)
          }
          const heroStar = rng() < 0.03
          next.push({
            u: Math.max(0, Math.min(1, u)),
            v: Math.max(0, Math.min(1, v)),
            sprite,
            size: heroStar ? 9 + rng() * 3.5 : 4.4 + rng() * 3.2,
            phase: rng() * TAU,
            twinkle: 1.3 + rng() * 2.4,
            angle: 0,
            dist: 0,
            theta: 0,
            omega: 0,
            near: 0,
            eye: 0,
          })
        }
      }
      particles = next
      ready = true
      geoReady = false
    }

    const prepare = () => {
      resize()
      buildParticles()
      kick()
    }

    const draw = (now: number) => {
      raf = 0
      if (!visibleRef.current || !size.w || !size.h) {
        last = 0
        lastPaint = 0
        return
      }
      if (reduced) {
        ctx.clearRect(0, 0, size.w, size.h)
        last = 0
        lastPaint = 0
        return
      }
      if (!ready) {
        if (img.complete && img.naturalWidth > 0) buildParticles()
        if (!ready) return
      }

      if (optimized && now - lastPaint < MIN_PAINT_MS) {
        raf = requestAnimationFrame(draw)
        return
      }
      lastPaint = now

      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const w = size.w
      const h = size.h
      const active = hoverRef.current
      const target = active ? 1 : 0
      energy += (target - energy) * Math.min(1, dt * (active ? 5.5 : 3.4))

      if (!active && energy < 0.004) {
        energy = 0
        burst = 0
        center.init = false
        ctx.clearRect(0, 0, w, h)
        return
      }

      // Consume a click so the next frame fires one supernova kick.
      if (burstRef.current) {
        burstRef.current = false
        burst = 1
        burstPos.x = pointerRef.current.x
        burstPos.y = pointerRef.current.y
      }

      const px = pointerRef.current.x
      const py = pointerRef.current.y
      const pointerInside = px >= 0 && py >= 0
      if (active && pointerInside) {
        if (!center.init) {
          center.x = px
          center.y = py
          center.init = true
        } else {
          const k = 1 - Math.exp(-dt * 13)
          center.x += (px - center.x) * k
          center.y += (py - center.y) * k
        }
      }
      const cx = center.x
      const cy = center.y
      const t = now * 0.001
      burst *= Math.exp(-dt * 2.8)

      // Fade previous light into trails instead of clearing the canvas.
      ctx.globalCompositeOperation = 'destination-out'
      const fade = 1 - Math.pow(0.9, dt * 60)
      ctx.fillStyle = `rgba(0,0,0,${fade})`
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'

      // Local portal depth beneath the particles, accretion ribbons, the
      // newborn star and its four-point flare. The optimized tier blits
      // cached gradient sprites; the current tier keeps the per-frame work.
      if (energy > 0.01 && center.init) {
        const radius = Math.max(w, h) * 0.62
        const pulse = 0.84 + 0.16 * Math.sin(t * 5.2)
        const drawFlare = () => {
          ctx.translate(cx, cy)
          ctx.rotate(t * 0.4)
          ctx.globalAlpha = energy * 0.85
          ctx.strokeStyle = 'rgba(255,244,214,0.9)'
          ctx.lineCap = 'round'
          for (const len of [26, 17]) {
            ctx.lineWidth = len === 26 ? 1.4 : 1
            ctx.beginPath()
            ctx.moveTo(-len, 0)
            ctx.lineTo(len, 0)
            ctx.moveTo(0, -len)
            ctx.lineTo(0, len)
            ctx.stroke()
          }
        }

        if (optimized) {
          if (!depthCache || depthRadius !== radius) {
            depthCache = makeDepthCache(radius)
            depthRadius = radius
          }
          ctx.save()
          ctx.globalAlpha = energy
          ctx.drawImage(depthCache, cx - radius, cy - radius, radius * 2, radius * 2)
          ctx.restore()

          ctx.save()
          ctx.translate(cx, cy)
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = energy * 0.8
          for (const ribbon of ribbonCaches) {
            ctx.save()
            ctx.rotate(-0.32 + t * ribbon.speed)
            ctx.drawImage(
              ribbon.canvas,
              -ribbon.radius,
              -ribbon.radius,
              ribbon.radius * 2,
              ribbon.radius * 2
            )
            ctx.restore()
          }
          ctx.restore()

          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          if (haloCache) {
            const haloRadius = 64 * pulse
            ctx.globalAlpha = energy
            ctx.drawImage(
              haloCache,
              cx - haloRadius,
              cy - haloRadius,
              haloRadius * 2,
              haloRadius * 2
            )
            ctx.globalAlpha = 1
          }
          drawFlare()
          ctx.restore()
        } else {
          const depth = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius)
          depth.addColorStop(0, `rgba(10,8,34,${0.13 * energy})`)
          depth.addColorStop(0.42, `rgba(17,11,48,${0.08 * energy})`)
          depth.addColorStop(1, 'rgba(17,11,48,0)')
          ctx.fillStyle = depth
          ctx.beginPath()
          ctx.arc(cx, cy, radius, 0, TAU)
          ctx.fill()

          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(-0.32)
          ctx.globalCompositeOperation = 'lighter'
          for (const [rx, ry, lw, speed, span, offset] of RIBBONS) {
            const start = offset + t * speed
            const conic = ctx.createConicGradient(start, 0, 0)
            conic.addColorStop(0, 'rgba(56,225,255,0.9)')
            conic.addColorStop(0.33, 'rgba(139,108,255,0.9)')
            conic.addColorStop(0.66, 'rgba(255,92,214,0.9)')
            conic.addColorStop(1, 'rgba(56,225,255,0.9)')
            ctx.strokeStyle = conic
            ctx.lineWidth = lw
            ctx.lineCap = 'round'
            ctx.globalAlpha = energy * 0.8
            ctx.beginPath()
            ctx.ellipse(0, 0, rx, ry, 0, start, start + span)
            ctx.stroke()
          }
          ctx.restore()

          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 64 * pulse)
          halo.addColorStop(0, `rgba(255,255,255,${0.95 * energy})`)
          halo.addColorStop(0.14, `rgba(255,226,160,${0.62 * energy})`)
          halo.addColorStop(0.38, `rgba(163,108,255,${0.22 * energy})`)
          halo.addColorStop(1, 'rgba(90,70,255,0)')
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(cx, cy, 64 * pulse, 0, TAU)
          ctx.fill()
          drawFlare()
          ctx.restore()
        }
      }

      // Supernova flash and shock ring on click/tap.
      const burstX = burstPos.x
      const burstY = burstPos.y
      if (burst > 0.01 && burstX >= 0 && burstY >= 0) {
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        if (optimized && flashCache) {
          ctx.globalAlpha = burst * energy
          ctx.drawImage(flashCache, burstX - 150, burstY - 150, 300, 300)
          ctx.globalAlpha = 1
        } else {
          const flash = ctx.createRadialGradient(burstX, burstY, 0, burstX, burstY, 150)
          flash.addColorStop(0, `rgba(255,255,255,${0.6 * burst * energy})`)
          flash.addColorStop(0.28, `rgba(190,160,255,${0.32 * burst * energy})`)
          flash.addColorStop(1, 'rgba(110,80,255,0)')
          ctx.fillStyle = flash
          ctx.beginPath()
          ctx.arc(burstX, burstY, 150, 0, TAU)
          ctx.fill()
        }

        const shock = 26 + (1 - burst) * 128
        const shockFade = burst * energy * 0.65
        ctx.lineWidth = 1.6 + burst * 1.6
        ctx.strokeStyle = `rgba(255,232,196,${shockFade})`
        ctx.beginPath()
        ctx.ellipse(burstX, burstY, shock, shock * 0.62, -0.4, 0, TAU)
        ctx.stroke()
        ctx.strokeStyle = `rgba(120,190,255,${shockFade * 0.75})`
        ctx.beginPath()
        ctx.ellipse(burstX, burstY, shock * 1.12, shock * 0.68, -0.4, 0, TAU)
        ctx.stroke()
        ctx.restore()
      }

      // Each particle orbits the pointer at its own angular speed, which
      // winds the portrait into spiral arms the longer the hover lasts.
      updateGeometry(w, h, cx, cy)
      const unwind = active ? 0 : Math.exp(-dt * 3.3)
      const swirlBoost = 1 + burst * 1.5
      const kickActive = burst > 0.005
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const dist = p.dist
        const near = p.near

        if (active) {
          p.angle +=
            p.omega * swirlBoost * dt * (0.82 + 0.18 * Math.sin(t * 0.9 + p.phase)) * energy
        } else {
          p.angle *= unwind
        }

        const theta = p.theta + p.angle
        let r = dist * (1 + 0.34 * p.eye * energy - 0.14 * near * energy)
        r += Math.sin(t * 2.3 - dist * 0.045 + p.phase) * (0.7 + 6.5 * near) * energy
        const shimmer = (1 - near * 0.7) * energy
        let x = cx + Math.cos(theta) * r + Math.sin(t * 1.1 + p.phase) * 1.6 * shimmer
        let y = cy + Math.sin(theta) * r + Math.cos(t * 0.9 + p.phase * 1.6) * 1.6 * shimmer

        if (kickActive) {
          const bdx = x - burstX
          const bdy = y - burstY
          const bd = Math.sqrt(bdx * bdx + bdy * bdy) + 0.001
          const kick = burst * 78 * Math.exp(-(bd * bd) / (170 * 170)) * energy
          x += (bdx / bd) * kick
          y += (bdy / bd) * kick
        }

        const twinkle = 0.68 + 0.32 * Math.sin(t * p.twinkle + p.phase)
        const s = p.size * (0.84 + 0.28 * twinkle) * (0.86 + 0.14 * energy)
        ctx.globalAlpha = energy * (0.5 + 0.5 * twinkle)
        ctx.drawImage(p.sprite, x - s * 0.5, y - s * 0.5, s, s)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      raf = requestAnimationFrame(draw)
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    loopRef.current = kick

    const onLoad = () => prepare()
    const onResize = () => {
      resize()
      kick()
    }

    resize()
    if (img.complete && img.naturalWidth > 0) prepare()
    else img.addEventListener('load', onLoad)
    window.addEventListener('resize', onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(canvas)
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
      ro.disconnect()
      img.removeEventListener('load', onLoad)
      window.removeEventListener('resize', onResize)
    }
  }, [reduced, src, quality])

  // Keep hover state in a ref so the animation loop reads it without restarting.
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
    burstRef.current = true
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
        data-nova-canvas
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  )
}
