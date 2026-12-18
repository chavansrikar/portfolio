/**
 * demos — live recreations of 20 famous hover patterns.
 *
 * Conveys: the Hover Lab is a real reference shelf. Every effect is built
 * with plain DOM, CSS and Framer Motion so it can be copied into the main
 * portfolio without pulling in a new dependency. Heavy pointer loops are
 * scoped to one stage and respect reduced motion.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion'
import { asset } from '@/lib/assets'
import { useIsDesktop, usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { Magnetic } from '@/components/ui/Magnetic'

/** Small mono instruction inside a demo stage. */
function Hint({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p
      className={`mt-2 text-center font-mono text-[8.5px] font-bold uppercase leading-relaxed tracking-[0.12em] ${
        dark ? 'text-[#bdb6a4]' : 'text-[#555]'
      }`}
    >
      {children}
    </p>
  )
}

/* ---------------------------------------------------------------- 01 */
function MagneticDemo() {
  return (
    <div data-testid="magnetic-stage" className="flex w-full flex-col items-center gap-3">
      <Magnetic strength={0.5} radius={1.35}>
        <button
          type="button"
          className="inline-flex min-h-12 items-center justify-center border-2 border-[#111] bg-[#e2462f] px-7 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#111] shadow-[4px_4px_0_#111]"
        >
          Magnetic
        </button>
      </Magnetic>
      <Hint>Hover near the button — it leans, then springs home</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 02 */
type Direction = 'left' | 'right' | 'top' | 'bottom'

function DirectionFillDemo() {
  const [state, setState] = useState<{ dir: Direction; active: boolean }>({
    dir: 'left',
    active: false,
  })
  const raf = useRef<number | undefined>(undefined)
  const reduced = usePrefersReducedMotion()

  useEffect(
    () => () => {
      if (raf.current) cancelAnimationFrame(raf.current)
    },
    []
  )

  const enter = (event: React.PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const edges: Array<[Direction, number]> = [
      ['left', x],
      ['right', rect.width - x],
      ['top', y],
      ['bottom', rect.height - y],
    ]
    edges.sort((a, b) => a[1] - b[1])
    const dir = edges[0][0]
    if (raf.current) cancelAnimationFrame(raf.current)
    setState({ dir, active: false })
    if (reduced) {
      setState({ dir, active: true })
      return
    }
    raf.current = requestAnimationFrame(() => setState({ dir, active: true }))
  }

  const leave = () => {
    if (raf.current) cancelAnimationFrame(raf.current)
    setState((prev) => ({ ...prev, active: false }))
  }

  const parked =
    state.dir === 'left'
      ? 'translate(-101%, 0)'
      : state.dir === 'right'
        ? 'translate(101%, 0)'
        : state.dir === 'top'
          ? 'translate(0, -101%)'
          : 'translate(0, 101%)'

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <button
        type="button"
        data-testid="fill-button"
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={() => setState({ dir: 'left', active: true })}
        onBlur={leave}
        style={{ backgroundColor: '#fbf9f2' }}
        className="relative min-h-12 overflow-hidden border-2 border-[#111] bg-[#fbf9f2] px-8 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111] shadow-[4px_4px_0_#111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
      >
        <span
          aria-hidden
          className="absolute inset-0 bg-[#111]"
          style={{
            transform: state.active ? 'translate(0, 0)' : parked,
            transition: state.active
              ? 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
          }}
        />
        <span
          className="relative z-10 transition-colors duration-200"
          style={{ color: state.active ? '#f6f3e7' : '#0b0b0b' }}
        >
          Direction fill
        </span>
      </button>
      <Hint>Enter from any edge — the fill starts where you crossed</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 03 */
function GradientBorderDemo() {
  const ref = useRef<HTMLDivElement>(null)

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={ref}
        data-testid="gradient-border"
        onPointerMove={move}
        className="relative w-full max-w-[320px] rounded-[6px] p-[2px]"
        style={{
          background:
            'radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), #e2462f 0%, #8b6cff 34%, #2c2c2c 72%)',
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-2 rounded-[10px] opacity-70 blur-lg"
          style={{
            background:
              'radial-gradient(150px circle at var(--mx, 50%) var(--my, 50%), rgba(226,70,47,0.34), transparent 70%)',
          }}
        />
        <div className="relative rounded-[4px] bg-[#0b0b0b] px-5 py-6 text-[#f6f3e7]">
          <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#e2462f]">
            Stripe / Linear
          </p>
          <p className="mt-1 font-display text-xl font-bold leading-tight">
            The border follows you.
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#bdb6a4]">
            A 2px gradient rim and a soft bloom behind the panel.
          </p>
        </div>
      </div>
      <Hint dark>Move across the card — the rim tracks the pointer</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 04 */
function GooeyDemo() {
  const rawId = useId()
  const filterId = `hl-goo-${rawId.replace(/:/g, '')}`

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="group relative inline-flex items-center justify-center px-4 py-3">
        <svg className="absolute h-0 w-0" aria-hidden>
          <defs>
            <filter
              id={filterId}
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
                result="goo"
              />
              <feBlend in="SourceGraphic" in2="goo" />
            </filter>
          </defs>
        </svg>
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ filter: `url(#${filterId})` }}
        >
          <span className="absolute inset-x-6 inset-y-1.5 rounded-full bg-[#111] transition-transform duration-500 group-hover:scale-x-105" />
          <span className="absolute left-5 top-1/2 h-8 w-8 -translate-y-1/2 scale-75 rounded-full bg-[#111] transition-transform duration-500 group-hover:-translate-x-3 group-hover:scale-110" />
          <span className="absolute right-5 top-1/2 h-8 w-8 -translate-y-1/2 scale-75 rounded-full bg-[#111] transition-transform duration-500 group-hover:translate-x-3 group-hover:scale-110" />
        </div>
        <button
          type="button"
          data-testid="gooey-button"
          style={{
            background: 'transparent',
            border: 'none',
            boxShadow: 'none',
            borderRadius: 9999,
          }}
          className="relative z-10 rounded-full px-8 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#f6f3e7]"
        >
          Gooey
        </button>
      </div>
      <Hint>Hover — the side blobs melt into the body</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 05 */
function ElasticDemo() {
  const reduced = usePrefersReducedMotion()

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <motion.button
        type="button"
        data-testid="elastic-button"
        whileHover={reduced ? undefined : { scale: 1.08, rotate: -1.5 }}
        whileTap={reduced ? undefined : { scale: 0.9, rotate: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 12 }}
        className="inline-flex min-h-12 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-8 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#111] shadow-[4px_4px_0_#111]"
      >
        Press me
      </motion.button>
      <Hint>Hover to stretch · press to squish · release to overshoot</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 06 */
function TiltDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    el.style.setProperty('--rx', `${(0.5 - py) * 16}deg`)
    el.style.setProperty('--ry', `${(px - 0.5) * 16}deg`)
    el.style.setProperty('--gx', `${px * 100}%`)
    el.style.setProperty('--gy', `${py * 100}%`)
  }

  const leave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--gx', '50%')
    el.style.setProperty('--gy', '50%')
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="hl-perspective w-full max-w-[300px]">
        <div
          ref={ref}
          data-testid="tilt-card"
          onPointerMove={move}
          onPointerLeave={leave}
          className="hl-preserve group relative rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] p-5 transition-transform duration-150 will-change-transform"
          style={{
            transform:
              'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(0)',
          }}
        >
          <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#942513]">
            Apple TV / Stripe
          </p>
          <p className="mt-1 font-display text-xl font-bold leading-tight text-[#111]">
            A card with depth.
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#444]">
            Perspective, two rotations and a glare that tracks the same point.
          </p>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(220px circle at var(--gx, 50%) var(--gy, 50%), rgba(226,70,47,0.22), transparent 65%)',
            }}
          />
        </div>
      </div>
      <Hint>Move over the card — it tilts and the glare follows</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 07 */
function SpotlightDemo() {
  const ref = useRef<HTMLDivElement>(null)

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={ref}
        data-testid="spotlight-card"
        onPointerMove={move}
        className="relative w-full max-w-[320px] overflow-hidden rounded-[4px] border-2 border-[#2b2b2b] bg-[#0b0b0b] px-5 py-6 text-[#f6f3e7]"
        style={{
          backgroundImage:
            'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.14), transparent 70%)',
        }}
      >
        <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#e2462f]">
          Vercel / Linear
        </p>
        <p className="mt-1 font-display text-xl font-bold leading-tight">
          Only where you look.
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#bdb6a4]">
          The surface stays dark; a radial pool of light follows the pointer.
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-[#2b2b2b] pt-2 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#8f897a]">
          <span>surface / 01</span>
          <span>pointer</span>
        </div>
      </div>
      <Hint dark>Move across the panel — the spotlight follows</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 08 */
function ConicBorderDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        data-testid="conic-card"
        className="relative w-full max-w-[300px] overflow-hidden rounded-[6px] p-[2px]"
      >
        <div
          aria-hidden
          className="hl-conic-spin absolute"
          style={{
            inset: '-100%',
            background:
              'conic-gradient(from 0deg, transparent 0deg, #e2462f 38deg, #8b6cff 92deg, transparent 150deg, transparent 360deg)',
          }}
        />
        <div className="relative rounded-[4px] bg-[#0b0b0b] px-5 py-6 text-[#f6f3e7]">
          <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#e2462f]">
            Magic UI / Aceternity
          </p>
          <p className="mt-1 font-display text-xl font-bold leading-tight">
            A border with a pulse.
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#bdb6a4]">
            One oversized conic gradient, clipped to a 2px frame, rotating forever.
          </p>
        </div>
      </div>
      <Hint dark>No pointer needed — the beam keeps orbiting</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 09 */
function MagneticGridDemo() {
  const gridRef = useRef<HTMLDivElement>(null)
  const tileRefs = useRef<Array<HTMLDivElement | null>>([])
  const reduced = usePrefersReducedMotion()

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return
    const grid = gridRef.current
    if (!grid) return
    const gridRect = grid.getBoundingClientRect()
    const px = event.clientX - gridRect.left
    const py = event.clientY - gridRect.top
    for (const tile of tileRefs.current) {
      if (!tile) continue
      const rect = tile.getBoundingClientRect()
      const cx = rect.left - gridRect.left + rect.width / 2
      const cy = rect.top - gridRect.top + rect.height / 2
      const dx = px - cx
      const dy = py - cy
      const distance = Math.hypot(dx, dy)
      const pull = Math.max(0, 1 - distance / 92)
      tile.style.transform = `translate3d(${(dx * pull * 0.2).toFixed(1)}px, ${(
        dy *
        pull *
        0.2
      ).toFixed(1)}px, 0)`
    }
  }

  const leave = () => {
    for (const tile of tileRefs.current) {
      if (tile) tile.style.transform = ''
    }
  }

  const glyphs = ['✦', '·', '×', '+', '░', '▒', '◆', '→', '⌁']

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={gridRef}
        data-testid="magnetic-grid"
        onPointerMove={move}
        onPointerLeave={leave}
        className="grid grid-cols-3 gap-2"
      >
        {glyphs.map((glyph, index) => (
          <div
            key={glyph}
            ref={(node) => {
              tileRefs.current[index] = node
            }}
            className="grid h-14 w-14 place-items-center border-2 border-[#111] bg-[#fbf9f2] font-mono text-lg font-bold text-[#111] shadow-[2px_2px_0_#111] transition-transform duration-150 ease-out"
          >
            {glyph}
          </div>
        ))}
      </div>
      <Hint>Move across the grid — every tile leans toward the pointer</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 10 */
function FlipDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        className="hl-flip h-[170px] w-full max-w-[280px]"
        tabIndex={0}
        role="button"
        aria-label="Flip card demo"
      >
        <div className="hl-flip-inner relative h-full w-full">
          <div className="hl-flip-face flex flex-col justify-between rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] p-4">
            <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#942513]">
              Front / 01
            </span>
            <span className="font-display text-2xl font-black leading-none tracking-tight text-[#111]">
              HOVER
              <br />
              TO FLIP
            </span>
            <span className="font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#555]">
              Hover or focus
            </span>
          </div>
          <div className="hl-flip-face hl-flip-back flex flex-col justify-between rounded-[4px] border-2 border-[#111] bg-[#e2462f] p-4">
            <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#111]">
              Back / 02
            </span>
            <span className="font-display text-2xl font-black leading-none tracking-tight text-[#111]">
              THE
              <br />
              OTHER SIDE
            </span>
            <span className="font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#111]">
              Still here
            </span>
          </div>
        </div>
      </div>
      <Hint>Hover or tab into the card — it turns over</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 11 */
function ViewBubbleDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 280, damping: 26, mass: 0.45 })
  const springY = useSpring(y, { stiffness: 280, damping: 26, mass: 0.45 })
  const [hovered, setHovered] = useState(false)

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    x.set(event.clientX - rect.left)
    y.set(event.clientY - rect.top)
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        ref={ref}
        data-testid="view-card"
        onPointerEnter={() => setHovered(true)}
        onPointerMove={move}
        onPointerLeave={() => setHovered(false)}
        className="group relative h-[210px] w-full max-w-[320px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#0b0b0b]"
      >
        <img
          src={asset('/nasa-space-apps-2026-first-place-800.webp')}
          alt="NASA Space Apps Challenge first-place project"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0b]/55 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2 border border-[#f6f3e7]/35 bg-[#0b0b0b]/65 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#f6f3e7]">
          NASA Space Apps · 2026
        </span>
        <motion.div
          data-testid="view-bubble"
          aria-hidden
          style={{ x: springX, y: springY }}
          className={`pointer-events-none absolute left-0 top-0 z-10 transition-opacity duration-200 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#111] bg-[#e2462f] font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[3px_3px_0_#111]">
            View
          </span>
        </motion.div>
      </div>
      <Hint>Hover the image — a spring label trails the pointer</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 12 */
const SCRAMBLE_TARGET = 'DECODE'
const SCRAMBLE_GLYPHS = '!<>-_\\/[]{}—=+*^?#░▒▓█'

function ScrambleDemo() {
  const [text, setText] = useState(SCRAMBLE_TARGET)
  const frame = useRef<number | undefined>(undefined)
  const reduced = usePrefersReducedMotion()

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current)
    },
    []
  )

  const run = () => {
    if (reduced) {
      setText(SCRAMBLE_TARGET)
      return
    }
    if (frame.current) cancelAnimationFrame(frame.current)
    const started = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - started) / 720)
      const revealed = Math.floor(progress * SCRAMBLE_TARGET.length)
      let next = ''
      for (let i = 0; i < SCRAMBLE_TARGET.length; i += 1) {
        if (i < revealed) next += SCRAMBLE_TARGET[i]
        else next += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)]
      }
      setText(next)
      if (progress < 1) frame.current = requestAnimationFrame(step)
      else setText(SCRAMBLE_TARGET)
    }
    frame.current = requestAnimationFrame(step)
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <span
        data-testid="scramble"
        tabIndex={0}
        aria-label={SCRAMBLE_TARGET}
        onPointerEnter={run}
        onFocus={run}
        className="inline-block min-h-[52px] cursor-default font-display text-[clamp(2.4rem,8vw,3.6rem)] font-black leading-none tracking-[-0.04em] text-[#111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
      >
        {text}
      </span>
      <Hint>Hover or focus — random glyphs resolve into the word</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 13 */
const SPLIT_WORD = 'STAGGER'

const splitContainer = {
  rest: {},
  hover: { transition: { staggerChildren: 0.035 } },
}

const splitLetter = {
  rest: { y: 0, rotate: 0, color: '#0b0b0b' },
  hover: {
    y: -10,
    rotate: -7,
    color: '#e2462f',
    transition: { type: 'spring' as const, stiffness: 420, damping: 16 },
  },
}

function SplitLettersDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <motion.div
        data-testid="split-line"
        tabIndex={0}
        aria-label={SPLIT_WORD}
        initial="rest"
        animate="rest"
        whileHover="hover"
        whileFocus="hover"
        variants={splitContainer}
        className="flex items-end gap-[0.02em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
      >
        {SPLIT_WORD.split('').map((letter, index) => (
          <motion.span
            key={`${letter}-${index}`}
            aria-hidden
            variants={splitLetter}
            className="inline-block font-display text-[clamp(2.2rem,8vw,3.4rem)] font-black leading-none tracking-[-0.04em]"
          >
            {letter}
          </motion.span>
        ))}
      </motion.div>
      <Hint>Hover the word — each letter lifts on its own beat</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 14 */
function UnderlineDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.18em] text-[#555]">
        Editorial / classic
      </span>
      <a
        href="#hover-lab"
        data-testid="underline-link"
        onClick={(event) => event.preventDefault()}
        className="hl-underline group inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
      >
        Read the case study
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </a>
      <Hint>Hover or focus — the rule draws and the arrow steps forward</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 15 */
function ImageTextDemo() {
  const image = asset('/profile-full.webp')
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <span
        data-testid="image-text"
        tabIndex={0}
        aria-label="HOVER"
        className="hl-image-text inline-block cursor-default font-display text-[clamp(2.8rem,9vw,4.4rem)] font-black leading-none tracking-[-0.055em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
        style={{ '--hl-img': `url(${image})` } as CSSProperties}
      >
        HOVER
      </span>
      <Hint>Hover the word — a photograph fills the letterforms</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 16 */
const MARQUEE_ITEMS = ['MAGNETIC', 'SPOTLIGHT', 'SCRAMBLE', 'CLIP-PATH', 'GLITCH', 'GOOEY']

function MarqueeDemo() {
  const trackRef = useRef<HTMLDivElement>(null)
  const speed = useRef(38)
  const targetSpeed = useRef(38)
  const offset = useRef(0)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const track = trackRef.current
    if (!track) return
    let raf = 0
    let last = performance.now()
    let half = track.scrollWidth / 2
    const observer = new ResizeObserver(() => {
      half = track.scrollWidth / 2
    })
    observer.observe(track)

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      // Ease toward the hover target so the ticker spins up and settles.
      const ease = 1 - Math.exp(-dt * 5)
      speed.current += (targetSpeed.current - speed.current) * ease
      offset.current += speed.current * dt
      if (half > 0 && offset.current >= half) offset.current -= half
      track.style.transform = `translate3d(${-offset.current}px, 0, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [reduced])

  const copy = (duplicate: boolean) => (
    <div
      key={duplicate ? 'second' : 'first'}
      aria-hidden={duplicate}
      className="flex shrink-0 items-center gap-4 pr-4"
    >
      {MARQUEE_ITEMS.map((item) => (
        <span key={item} className="flex items-center gap-4">
          <span className="font-display text-2xl font-black tracking-tight text-[#111]">
            {item}
          </span>
          <span aria-hidden className="font-mono text-sm text-[#e2462f]">
            ✦
          </span>
        </span>
      ))}
    </div>
  )

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        className="w-full overflow-hidden border-y-2 border-[#111] bg-[#fbf9f2] py-2"
        onPointerEnter={() => {
          targetSpeed.current = 190
        }}
        onPointerLeave={() => {
          targetSpeed.current = 38
        }}
      >
        <div ref={trackRef} data-testid="marquee-track" className="flex w-max will-change-transform">
          {copy(false)}
          {copy(true)}
        </div>
      </div>
      <Hint>Hover the ticker — it accelerates, then eases back</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 17 */
function TrailingCursorDemo() {
  const stageRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const ringX = useSpring(x, { stiffness: 170, damping: 16, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 170, damping: 16, mass: 0.6 })
  const [visible, setVisible] = useState(false)
  const [hot, setHot] = useState(false)
  const fine = useIsDesktop()

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    x.set(event.clientX - rect.left)
    y.set(event.clientY - rect.top)
    setVisible(true)
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        ref={stageRef}
        data-testid="cursor-stage"
        onPointerMove={move}
        onPointerEnter={() => setVisible(true)}
        onPointerLeave={() => {
          setVisible(false)
          setHot(false)
        }}
        className="hl-cursor-stage relative flex h-[220px] w-full max-w-[320px] items-center justify-center overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#0b0b0b]"
      >
        <div className="flex flex-wrap items-center justify-center gap-2 px-4">
          {['PROJECT', 'STUDIO', 'INDEX'].map((label) => (
            <button
              key={label}
              type="button"
              onPointerEnter={() => setHot(true)}
              onPointerLeave={() => setHot(false)}
              className="border border-[#3a3a3a] bg-[#111] px-2.5 py-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-[#d8d2c0]"
            >
              {label}
            </button>
          ))}
        </div>
        {fine && (
          <>
            <motion.div
              aria-hidden
              style={{ x, y }}
              animate={{ opacity: visible ? 1 : 0 }}
              transition={{ opacity: { duration: 0.2 } }}
              className="pointer-events-none absolute left-0 top-0 z-20"
            >
              <span className="block h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e2462f]" />
            </motion.div>
            <motion.div
              data-testid="cursor-ring"
              aria-hidden
              style={{ x: ringX, y: ringY }}
              animate={{ opacity: visible ? 1 : 0, scale: hot ? 1.8 : 1 }}
              transition={{
                opacity: { duration: 0.2 },
                scale: { type: 'spring', stiffness: 300, damping: 20 },
              }}
              className="pointer-events-none absolute left-0 top-0 z-10"
            >
              <span className="block h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#e2462f]" />
            </motion.div>
          </>
        )}
        {!fine && (
          <span className="absolute bottom-2 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#8f897a]">
            Desktop pointer only
          </span>
        )}
      </div>
      <Hint dark>Move inside the stage — the ring lags behind the dot</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 18 */
function ClipRevealDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const image = asset('/my-bharat-event.webp')

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--hl-rx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--hl-ry', `${event.clientY - rect.top}px`)
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        ref={ref}
        data-testid="clip-card"
        onPointerMove={move}
        className="hl-clip-card relative h-[210px] w-full max-w-[320px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#0b0b0b]"
      >
        <img
          src={image}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover grayscale contrast-125"
        />
        <img
          src={image}
          alt="My Bharat event audience"
          loading="lazy"
          decoding="async"
          className="hl-clip-layer absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute bottom-2 left-2 z-10 border border-[#f6f3e7]/35 bg-[#0b0b0b]/65 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#f6f3e7]">
          Hover to reveal
        </span>
      </div>
      <Hint>Move across the image — a circular lens opens in colour</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 19 */
function LiquidDemo() {
  const rawId = useId()
  const filterId = `hl-liquid-${rawId.replace(/:/g, '')}`
  const [active, setActive] = useState(false)
  const reduced = usePrefersReducedMotion()

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        data-testid="liquid-card"
        onPointerEnter={() => setActive(true)}
        onPointerLeave={() => setActive(false)}
        className="relative h-[210px] w-full max-w-[320px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#0b0b0b]"
      >
        <svg className="absolute h-0 w-0" aria-hidden>
          <defs>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.008 0.012"
                numOctaves="2"
                seed="4"
                result="noise"
              >
                <animate
                  attributeName="baseFrequency"
                  dur="7s"
                  values="0.008 0.012;0.016 0.022;0.008 0.012"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="16"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        <img
          src={asset('/my-bharat-event.webp')}
          alt="My Bharat event stage"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-[filter,transform] duration-500"
          style={{
            filter: active && !reduced ? `url(#${filterId})` : 'none',
            transform: active && !reduced ? 'scale(1.12)' : 'scale(1.05)',
          }}
        />
        <span className="absolute bottom-2 left-2 border border-[#f6f3e7]/35 bg-[#0b0b0b]/65 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#f6f3e7]">
          Liquid / SVG
        </span>
      </div>
      <Hint dark>Hover — turbulence pushes the pixels like water</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 20 */
function GlitchDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <span
        data-testid="glitch-text"
        data-text="GLITCH"
        tabIndex={0}
        aria-label="Glitch"
        className="hl-glitch inline-block font-display text-[clamp(2.6rem,9vw,4rem)] font-black leading-none tracking-[-0.05em] text-[#f6f3e7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
      >
        GLITCH
      </span>
      <Hint dark>Hover — the title tears into RGB slices</Hint>
    </div>
  )
}

/**
 * Renders the live demo for one numbered hover pattern. The parent remounts
 * this component to replay entrance / one-shot motion.
 */
export function HoverDemo({ id }: { id: number }) {
  switch (id) {
    case 1:
      return <MagneticDemo />
    case 2:
      return <DirectionFillDemo />
    case 3:
      return <GradientBorderDemo />
    case 4:
      return <GooeyDemo />
    case 5:
      return <ElasticDemo />
    case 6:
      return <TiltDemo />
    case 7:
      return <SpotlightDemo />
    case 8:
      return <ConicBorderDemo />
    case 9:
      return <MagneticGridDemo />
    case 10:
      return <FlipDemo />
    case 11:
      return <ViewBubbleDemo />
    case 12:
      return <ScrambleDemo />
    case 13:
      return <SplitLettersDemo />
    case 14:
      return <UnderlineDemo />
    case 15:
      return <ImageTextDemo />
    case 16:
      return <MarqueeDemo />
    case 17:
      return <TrailingCursorDemo />
    case 18:
      return <ClipRevealDemo />
    case 19:
      return <LiquidDemo />
    case 20:
      return <GlitchDemo />
    default:
      return null
  }
}
