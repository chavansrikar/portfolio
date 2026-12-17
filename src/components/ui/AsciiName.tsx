/**
 * AsciiName — renders text through the block font as true square pixel art,
 * with a per-letter drop-in and click-to-wave replay.
 *
 * Conveys: the hero name as a crafted pixel object rather than a text heading.
 * Every filled cell is drawn as a crisp SVG rect in a 5×5 grid, so the pixels
 * stay perfectly square and gap-free at any size instead of depending on
 * block-glyph font metrics. The cell size is derived from the container width
 * so the art always fits, and letters settle immediately under reduced motion.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { toAscii } from '@/lib/ascii'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  text: string
  className?: string
  /** Minimum and maximum pixel-cell size for responsive fitting. */
  min?: number
  max?: number
  /** Seconds between consecutive letters dropping in. */
  stagger?: number
  /** Seconds before the first letter drops. */
  delay?: number
  /** Animate each letter falling in from above. */
  fall?: boolean
  /** How far above its resting place each letter starts. */
  from?: string
  /** Clip the falling letters to the name box. Disable for full-screen boots. */
  clip?: boolean
  /** Centre the row inside its container. */
  center?: boolean
  /** Fixed pixel-cell size (CSS length or number of px) — skips measurement. */
  fontSize?: string | number
  /** Hold the letters hidden until this becomes true. */
  play?: boolean
}

type Run = { x: number; y: number; w: number }

const GLYPH_COLS = 5
const GLYPH_ROWS = 5
const GAP_COLS = 1

/** Collapse each row's filled cells into horizontal runs for fewer SVG nodes. */
function glyphRuns(rows: string[]): Run[] {
  const runs: Run[] = []
  for (let y = 0; y < rows.length; y++) {
    const line = rows[y]
    let x = 0
    while (x < GLYPH_COLS) {
      if (line[x] === ' ' || !line[x]) {
        x += 1
        continue
      }
      const start = x
      while (x < GLYPH_COLS && line[x] !== ' ' && line[x]) x += 1
      runs.push({ x: start, y, w: x - start })
    }
  }
  return runs
}

/**
 * Renders text as pixel-perfect block art that always fits its container width.
 *
 * Each character is its own 5×5 SVG glyph, so the letters can drop in one at
 * a time and each pixel cell is an exact square with crisp edges.
 */
export function AsciiName({
  text,
  className = '',
  min = 2,
  max = 12,
  stagger = 0.04,
  delay = 0,
  fall = true,
  from = '-140%',
  clip = true,
  center = false,
  fontSize,
  play = true,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const [unit, setUnit] = useState(min)
  const reduced = usePrefersReducedMotion()
  const waveRef = useRef<{ revert: () => void } | null>(null)
  const waveRunRef = useRef(0)

  const upper = text.toUpperCase()
  const lines = toAscii(text)
  const chars = upper.split('')
  const totalUnits = chars.length * GLYPH_COLS + Math.max(0, chars.length - 1) * GAP_COLS

  const letters = chars.map((_, i) =>
    glyphRuns(lines.map((line) => line.slice(i * (GLYPH_COLS + GAP_COLS), i * (GLYPH_COLS + GAP_COLS) + GLYPH_COLS)))
  )

  useLayoutEffect(() => {
    if (fontSize != null) return
    const el = wrapRef.current
    if (!el) return

    const measure = () => {
      const w = el.clientWidth
      if (!w || !totalUnits) return
      const raw = Math.min(max, Math.max(min, (w * 0.99) / totalUnits))
      setUnit(Math.floor(raw * 100) / 100)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [fontSize, min, max, totalUnits])

  // A short, centre-out wave on click/tap. anime.js is loaded on demand so it
  // stays in the lazy `anime` chunk; no timer exists outside of a wave.
  const replayWave = useCallback(() => {
    if (!play || reduced) return
    const row = rowRef.current
    if (!row) return
    const waveLetters = Array.from(row.querySelectorAll<HTMLElement>('.ascii-fall'))
    if (!waveLetters.length) return

    // Stop any in-flight wave and any import that has not started one yet.
    waveRunRef.current += 1
    const run = waveRunRef.current
    waveRef.current?.revert()
    waveRef.current = null

    // `ascii-fall` uses `animation-fill-mode: both`, so its finished transform
    // would otherwise outrank the inline transform anime.js writes. Neutralise
    // it once — by interaction time the drop-in has already settled.
    for (const letter of waveLetters) letter.style.animation = 'none'

    const start = async () => {
      const { createTimeline, stagger: staggerLetters } = await import('animejs')
      if (run !== waveRunRef.current) return
      const timeline = createTimeline({
        onComplete: () => {
          if (run === waveRunRef.current) waveRef.current = null
        },
      })
      timeline.add(
        waveLetters,
        {
          scale: [1, 1.12, 1],
          rotate: [-3, 3, 0],
          duration: 360,
          ease: 'inOut(2)',
        },
        staggerLetters(45, { grid: [1, waveLetters.length], from: 'center' })
      )
      waveRef.current = timeline
    }
    void start()
  }, [play, reduced])

  useEffect(
    () => () => {
      waveRunRef.current += 1
      waveRef.current?.revert()
      waveRef.current = null
    },
    []
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      replayWave()
    }
  }

  const rowFontSize = fontSize != null
    ? typeof fontSize === 'number'
      ? `${fontSize}px`
      : fontSize
    : `${unit}px`

  return (
    <div
      ref={wrapRef}
      role="button"
      tabIndex={0}
      aria-label="Replay name animation"
      onClick={replayWave}
      onKeyDown={handleKeyDown}
      className={`relative w-full max-w-full min-w-0 ${clip ? 'overflow-hidden' : ''} ${className}`}
    >
      <div
        ref={rowRef}
        className={`ascii flex leading-none ${center ? 'justify-center' : ''}`}
        style={{ fontSize: rowFontSize, columnGap: '1em' }}
        aria-hidden
      >
        {letters.map((runs, i) => (
          <span
            key={i}
            className={fall && play ? 'ascii-fall block shrink-0 will-change-transform' : 'block shrink-0'}
            style={
              {
                width: `${GLYPH_COLS}em`,
                height: `${GLYPH_ROWS}em`,
                animationDelay: `${delay + i * stagger}s`,
                '--fall': from,
                opacity: play ? undefined : 0,
              } as CSSProperties
            }
          >
            <svg
              viewBox={`0 0 ${GLYPH_COLS} ${GLYPH_ROWS}`}
              width="100%"
              height="100%"
              shapeRendering="crispEdges"
              className="block"
              focusable="false"
            >
              {runs.map((run) => (
                <rect
                  key={`${run.x}-${run.y}`}
                  x={run.x}
                  y={run.y}
                  width={run.w}
                  height="1"
                  fill="currentColor"
                />
              ))}
            </svg>
          </span>
        ))}
      </div>
    </div>
  )
}
