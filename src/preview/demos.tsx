/**
 * demos — live, playable versions of all 30 portfolio animations.
 *
 * Conveys: the motion review page is a real gallery, not screenshots. Each
 * numbered demo reuses the actual portfolio component where the API allows
 * (Nova, SkillTile, Globe, ProfileCard, TiltCard, Magnetic, Button, AsciiName,
 * ShowMore, AsciiBoot, Reveal, ScrambleText, AsciiDivider, Counter) and
 * recreates the rest faithfully in a self-contained stage.
 */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  postArt,
  posts,
  profile,
  projectWins,
  stats,
} from '@/data/site'
import { asset } from '@/lib/assets'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { AsciiGridField } from '@/components/AsciiGridField'
import { AnsiPhoto } from '@/components/AnsiPhoto'
import { AsciiBoot } from '@/components/AsciiBoot'
import { ProfileCard } from '@/components/ProfileCard'
import { NovaPortrait } from '@/components/NovaPortrait'
import { AsciiArt } from '@/components/ui/AsciiArt'
import { AsciiDivider } from '@/components/ui/AsciiDivider'
import { AsciiName } from '@/components/ui/AsciiName'
import { Button } from '@/components/ui/Button'
import { Counter } from '@/components/ui/Counter'
import { Globe } from '@/components/ui/Globe'
import { Magnetic } from '@/components/ui/Magnetic'
import { RevealGroup, RevealItem } from '@/components/ui/Reveal'
import { ScrambleText } from '@/components/ui/ScrambleText'
import { ShowMore } from '@/components/ui/ShowMore'
import { SkillTile } from '@/components/ui/SkillTile'
import { TiltCard } from '@/components/ui/TiltCard'

export type MotionDemoProps = {
  id: number
  lenisOn: boolean
  lenisAvailable: boolean
  onToggleLenis: () => void
}

/** Small mono caption used inside demo stages. */
function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="text-center font-mono text-[9px] font-bold uppercase leading-relaxed tracking-[0.12em] text-[#555]">
      {children}
    </p>
  )
}

/* ---------------------------------------------------------------- 01 */
function NovaDemo() {
  const tiers = [
    {
      key: 'current' as const,
      label: 'Current',
      detail: '~2,700 stars · uncapped rAF',
    },
    {
      key: 'optimized' as const,
      label: 'Optimized',
      detail: '~1,300 stars · 30fps cap',
    },
  ]
  return (
    <div className="flex w-full flex-col items-center gap-2.5">
      <div className="grid w-full max-w-[380px] grid-cols-2 gap-2 sm:gap-3">
        {tiers.map((tier) => (
          <div
            key={tier.key}
            data-nova-demo={tier.key}
            className="flex min-w-0 flex-col items-center gap-1.5"
          >
            <div className="w-full max-w-[160px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#0b0b0b]">
              <NovaPortrait
                src={asset('/profile-full.webp')}
                alt={`${profile.name} portrait, ${tier.label.toLowerCase()} galaxy quality`}
                className="aspect-[3/4] w-full"
                quality={tier.key}
              />
            </div>
            <span className="text-center font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111]">
              {tier.label}
            </span>
            <span className="text-center font-mono text-[8.5px] leading-tight text-[#555]">
              {tier.detail}
            </span>
          </div>
        ))}
      </div>
      <Hint>Hover each portrait to wake the galaxy · click to fire a supernova</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 02 */
function LenisDemo({
  lenisOn,
  lenisAvailable,
  onToggleLenis,
}: {
  lenisOn: boolean
  lenisAvailable: boolean
  onToggleLenis: () => void
}) {
  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-3">
      <div className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111]">
        {lenisAvailable
          ? lenisOn
            ? 'Lenis is ON for this preview page'
            : 'Lenis is OFF — native scroll'
          : 'Unavailable on this device'}
      </div>
      <button
        type="button"
        data-testid="lenis-toggle"
        aria-pressed={lenisOn}
        disabled={!lenisAvailable}
        onClick={onToggleLenis}
        className={`inline-flex min-h-11 items-center justify-center border-2 border-[#111] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111] ${
          lenisOn
            ? 'bg-[#e2462f] shadow-[3px_3px_0_#111]'
            : 'bg-[#fbf9f2] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]'
        }`}
      >
        {lenisAvailable
          ? lenisOn
            ? 'Turn Lenis off'
            : 'Turn Lenis on'
          : 'Desktop fine-pointer only'}
      </button>
      <Hint>
        {lenisAvailable
          ? 'Toggle it, then scroll this page with your wheel or trackpad. Lenis runs one permanent rAF loop that interpolates wheel input.'
          : 'Lenis already skips touch pointers and reduced-motion users on the real site, so the preview does too.'}
      </Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 03 */
function AsciiGridDemo() {
  const reduced = usePrefersReducedMotion()
  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-2">
      <div
        className="relative h-[190px] w-full overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#f1eee3]"
        style={{ backgroundImage: 'var(--grid-paper)' }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ filter: 'grayscale(1) brightness(0)', opacity: 0.18 }}
        >
          <AsciiGridField />
        </div>
        {reduced && (
          <p className="absolute inset-0 grid place-items-center px-4 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-[#555]">
            Reduced motion: the field is a still canvas
          </p>
        )}
      </div>
      <Hint>Move the pointer across the field — ambient motes, halo, trail and scan band</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 04 */
function SkillTileDemo() {
  const tiles = [
    { label: 'Python', category: 'AI / ML' },
    { label: 'PyTorch', category: 'AI / ML' },
    { label: 'React / Next.js', category: 'Frontend' },
    { label: 'Docker', category: 'DevOps' },
  ]
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex flex-wrap items-start justify-center gap-3">
        {tiles.map((tile, i) => (
          <SkillTile
            key={tile.label}
            label={tile.label}
            category={tile.category}
            index={i}
          />
        ))}
      </div>
      <Hint>Hover or tap a tile — ripple, glyph field, particle trail and logo magnet</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 05 */
function AnsiPhotoDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="h-[220px] w-full max-w-[240px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#0b0b0b]">
        <AnsiPhoto
          src={asset('/portrait-alt.webp')}
          alt="Srikar at the NASA Space Apps Challenge"
          cols={44}
          className="h-full w-full"
        />
      </div>
      <Hint>Hover or tap the photo — it dissolves into dithered ANSI characters</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 06 */
function AsciiArtDemo() {
  const art = postArt[posts[0].title] ?? ['•']
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="grid w-full max-w-[380px] place-items-center rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-3 py-4">
        <AsciiArt
          art={art}
          fontSize={8}
          className="ascii-3d-sm text-center opacity-80"
        />
      </div>
      <Hint>Scramble on mount · hover for the 60fps glyph shimmer · replay re-scrambles</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 07 */
function GlobeDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="h-[230px] w-full max-w-[300px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#05070f]">
        <Globe className="h-full w-full" />
      </div>
      <Hint>Drag or use arrow keys — frames render on demand, no idle loop</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 08 */
function Typewriter() {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const full = projectWins[index]

    if (!deleting && text === full) {
      const t = window.setTimeout(() => setDeleting(true), 1600)
      return () => window.clearTimeout(t)
    }
    if (deleting && text === '') {
      setDeleting(false)
      setIndex((i) => (i + 1) % projectWins.length)
      return
    }

    const speed = deleting ? 45 : 85
    const t = window.setTimeout(() => {
      setText((prev) =>
        deleting ? full.slice(0, prev.length - 1) : full.slice(0, prev.length + 1)
      )
    }, speed)
    return () => window.clearTimeout(t)
  }, [text, deleting, index, reduced])

  return (
    <span className="font-mono text-[12px] text-[#111] sm:text-[14px]">
      <span
        aria-hidden
        className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#e2462f] align-middle"
      />
      {reduced ? projectWins[0] : text}
      <span className="ascii ml-0.5 inline-block animate-blink">▊</span>
    </span>
  )
}

function TypewriterDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="w-full max-w-[360px] rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-4 py-4 text-center">
        <Typewriter />
      </div>
      <Hint>Six verified project wins type and delete with one timeout at a time · cursor blinks on a CSS step</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 09 */
function BlinkChipsDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111]">
          <span
            aria-hidden
            className="inline-block h-1.5 w-1.5 animate-blink rounded-full bg-[#e2462f]"
          />
          live · builds
        </span>
        <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111]">
          <span
            aria-hidden
            className="inline-block h-1.5 w-1.5 animate-blink rounded-full bg-[#e2462f]"
          />
          syncing feed
        </span>
        <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111]">
          prompt <span aria-hidden className="ascii animate-blink">▌</span>
        </span>
      </div>
      <Hint>Continuous CSS opacity step at 1.05s — no JavaScript timer</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 10 */
const MINI_SECTIONS = [
  { label: 'Home', headline: 'AI-Native Software Engineer' },
  { label: 'About', headline: 'Problem first, then the build' },
  { label: 'Work', headline: 'Selected projects that ship' },
  { label: 'Contact', headline: 'Let’s build something' },
] as const

function MiniNavDemo() {
  const panelRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({ container: panelRef })
  const springProgress = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 38,
    mass: 0.5,
  })

  const onScroll = () => {
    const panel = panelRef.current
    if (!panel) return
    const max = panel.scrollHeight - panel.clientHeight
    if (max <= 0) return
    const ratio = Math.min(1, Math.max(0, panel.scrollTop / max))
    setActive(Math.round(ratio * (MINI_SECTIONS.length - 1)))
  }

  const jump = (i: number) => {
    const panel = panelRef.current
    if (!panel) return
    const target = panel.querySelector<HTMLElement>(`[data-mini-section="${i}"]`)
    if (!target) return
    panel.scrollTo({ top: target.offsetTop, behavior: reduced ? 'auto' : 'smooth' })
    setActive(i)
  }

  return (
    <div className="flex w-full max-w-[380px] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {MINI_SECTIONS.map((section, i) => (
          <button
            key={section.label}
            type="button"
            onClick={() => jump(i)}
            aria-pressed={active === i}
            className="relative min-h-9 shrink-0 overflow-hidden border-2 border-[#111] bg-[#fbf9f2] px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[2px_2px_0_#111]"
          >
            {active === i && (
              <motion.span
                layoutId="preview-nav-active"
                className="absolute inset-0 bg-[#e2462f]"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10">{section.label}</span>
          </button>
        ))}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#111] bg-[#fbf9f2]">
        <motion.div
          className="h-full w-full origin-left bg-[#111]"
          style={{ scaleX: reduced ? scrollYProgress : springProgress }}
        />
      </div>
      <div
        ref={panelRef}
        onScroll={onScroll}
        className="no-scrollbar h-[150px] w-full overflow-y-auto rounded-[4px] border-2 border-[#111] bg-[#f1eee3]"
      >
        {MINI_SECTIONS.map((section, i) => (
          <div
            key={section.label}
            data-mini-section={i}
            className="flex h-[150px] flex-col items-center justify-center gap-1 border-b border-[#111]/15 px-3 text-center"
            style={{ backgroundImage: 'var(--grid-paper)' }}
          >
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#555]">
              0{i + 1} / {section.label}
            </span>
            <span className="font-display text-base font-bold leading-tight text-[#111]">
              {section.headline}
            </span>
          </div>
        ))}
      </div>
      <Hint>Jump with the chips (layout spring) or scroll the panel (progress rail)</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 11 */
function ParallaxDemo() {
  const panelRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({ container: panelRef })
  const y = useTransform(scrollYProgress, [0, 1], [0, 92])
  const opacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.12])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.88])

  return (
    <div className="flex w-full max-w-[400px] flex-col items-center gap-2">
      <div
        ref={panelRef}
        className="no-scrollbar relative h-[210px] w-full overflow-y-auto rounded-[4px] border-2 border-[#111] bg-[#f1eee3]"
        style={{ backgroundImage: 'var(--grid-paper)' }}
      >
        <div className="relative h-[430px]">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 top-2 h-40 w-40 rounded-full bg-[#e2462f]/25 blur-2xl"
          />
          <motion.div
            style={reduced ? { y: 0, opacity: 1, scale: 1 } : { y, opacity, scale }}
            className="sticky top-0 flex h-[210px] origin-top flex-col justify-center gap-2 px-4"
          >
            <span className="ui-chip w-fit border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]">
              11 / hero parallax
            </span>
            <p className="max-w-[270px] font-display text-2xl font-black leading-[1.08] tracking-tight text-[#111]">
              AI-Native Software Engineer.
            </p>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#555]">
              Scroll inside this frame ↕
            </p>
          </motion.div>
        </div>
        <p className="px-4 pb-4 font-mono text-[9px] uppercase tracking-[0.14em] text-[#555]">
          ↓ the rest of the hero content
        </p>
      </div>
      <Hint>Scroll position drives translate, fade and scale — transform and opacity only</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 12 */
function ClockDemo() {
  const [time, setTime] = useState('')

  useEffect(() => {
    const update = () => {
      setTime(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
      )
    }
    update()
    const id = window.setInterval(update, 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-4 py-4 font-mono text-[10px] font-bold uppercase text-[#555]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full border border-[#111] bg-[#e2462f]/70" />
          <span className="relative inline-flex h-2 w-2 rounded-full border border-[#111] bg-[#e2462f]" />
        </span>
        <span>Local time (IST)</span>
        <span className="tabular-nums text-[#111]">{time}</span>
      </div>
      <Hint>1s interval updates the clock · availability ring pulses with CSS</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 13 */
function JourneyPulseDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-5 rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-5 py-5">
        <div className="relative grid h-[38px] w-[38px] place-items-center border-2 border-[#111] bg-[#fbf9f2] font-mono text-[11px] font-bold text-[#111] shadow-[3px_3px_0_#111]">
          ◆
          <span className="absolute -inset-1 animate-pulse-ring border-2 border-[#111]/30" />
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 border-2 border-[#111] bg-[#e2462f] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-[#111]">
          <span className="h-1 w-1 rounded-full bg-[#111] glow-dot" />
          current
        </span>
      </div>
      <Hint>Infinite pulse ring + glow-dot box-shadow on the current milestone</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 14 */
function PostArtWaveDemo() {
  const reduced = usePrefersReducedMotion()
  const art = postArt[posts[5].title] ?? ['•']
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="grid w-full max-w-[340px] place-items-center rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-3 py-4">
        <pre
          className="ascii whitespace-pre leading-[1.1] text-[#0b0b0b]"
          style={{ fontSize: '10px' }}
        >
          {art.map((line, i) => (
            <span
              key={i}
              className="block"
              style={
                reduced
                  ? undefined
                  : {
                      animation: `ascii-wave ${4.2 + (i % 3) * 0.5}s ease-in-out ${i * 0.1}s infinite`,
                    }
              }
            >
              {line}
            </span>
          ))}
        </pre>
      </div>
      <Hint>Every line floats on the compositor with a staggered CSS ascii-wave</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 15 */
function ProfileCardDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-1">
      <div className="flex h-[285px] w-full justify-center overflow-hidden">
        <div
          className="w-[288px] shrink-0"
          style={{ transform: 'scale(0.72)', transformOrigin: 'top center' }}
        >
          <ProfileCard />
        </div>
      </div>
      <Hint>Move the pointer for spring 3D tilt · strips slide in once on scroll</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 16 */
function TiltCardDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex w-full max-w-[340px] justify-center px-4 py-3">
        <TiltCard
          max={7}
          className="w-full max-w-[240px] border-2 border-[#111] bg-[#fbf9f2] p-4"
        >
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#942513]">
            Showcase · 2026
          </span>
          <p className="mt-1 font-display text-lg font-bold tracking-tight text-[#111]">
            RustRush 2.0
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[#444]">
            Rust, running for real in your browser.
          </p>
          <div className="mt-3 flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#111]">
            <span>Open build →</span>
            <span className="rounded-sm border border-[#111] px-1.5 py-0.5">rust</span>
          </div>
        </TiltCard>
      </div>
      <Hint>Move the pointer over the card — rotates up to 6–7° with a glare layer</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 17 */
function MagneticDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="grid h-[150px] w-full max-w-[340px] place-items-center rounded-[4px] border-2 border-[#111] bg-[#f1eee3]">
        <Magnetic strength={0.4} radius={1.1}>
          <Button variant="primary">Pull me closer</Button>
        </Magnetic>
      </div>
      <Hint>Desktop only — the button eases toward the cursor, then settles back</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 18 */
function ButtonDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-4 py-5">
        <Button variant="primary">Primary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="outline">Outline</Button>
      </div>
      <Hint>Hover any button — one sheen sweep plus a 420ms elastic scale pop</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 19 */
function HoverCardDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="group relative w-full max-w-[300px] border-2 border-[#111] bg-[#fbf9f2] p-4 transition-transform duration-300 hover:-translate-y-0.5">
        <span
          aria-hidden
          className="ascii pointer-events-none absolute inset-0 text-[11px] leading-none text-[#0b0b0b] opacity-0 transition-opacity duration-300 group-hover:opacity-70"
        >
          <span className="absolute left-1.5 top-1">┌</span>
          <span className="absolute right-1.5 top-1">┐</span>
          <span className="absolute bottom-1 left-1.5">└</span>
          <span className="absolute bottom-1 right-1.5">┘</span>
        </span>
        <div className="flex items-center justify-between gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-[4px] border-2 border-[#111] bg-[#f1eee3] font-mono text-[12px] font-bold text-[#111] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
            ✦
          </span>
          <span
            aria-hidden
            className="font-mono text-[12px] font-bold text-[#111] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          >
            ↗
          </span>
        </div>
        <p className="mt-3 font-display text-base font-bold tracking-tight text-[#111]">
          Hover this card
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-[#444]">
          Lift, corner brackets, icon tilt and an arrow nudge — CSS transforms only.
        </p>
      </div>
      <Hint>Hover or focus the card to reveal the ASCII corners</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 20 */
function AsciiNameDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        className="ascii-orange w-full max-w-[420px] px-1"
        style={
          {
            '--ascii-ink': '#bf3620',
            '--ascii-ink-rgb': '191 54 32',
          } as CSSProperties
        }
      >
        <AsciiName
          text={profile.name}
          max={5}
          min={1.1}
          stagger={0.035}
          delay={0.02}
          className="ascii-orange"
        />
      </div>
      <Hint>Click or tap the pixel name (or press Enter) to replay the centre-out wave</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 21 */
function ShowMoreDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-1">
      <ShowMore remaining={6} label="projects" onClick={() => {}} className="!mt-0" />
      <Hint>One-shot 1.8s scan on mount (delayed 0.2s) — press Replay to run it again</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 22 */
function BootDemo() {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-3">
      {playing && <AsciiBoot onDone={() => setPlaying(false)} />}
      <div className="w-full rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] px-4 py-4 text-center">
        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#555]">
          First visit per session
        </p>
        <p className="mt-1 font-display text-base font-bold text-[#111]">
          {playing ? 'Boot screen running…' : 'ASCII boot screen'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setPlaying(true)}
        disabled={playing}
        className="inline-flex min-h-11 items-center justify-center border-2 border-[#111] bg-[#e2462f] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111] shadow-[3px_3px_0_#111]"
      >
        {playing ? 'Running…' : 'Play boot screen'}
      </button>
      <Hint>Full-screen for ~1.4–2.2s: glyph rain, typed log, falling letters, exit fade</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 23 */
function RevealDemo() {
  const rows = [
    ['01', 'Problem framing'],
    ['02', 'Research + architecture'],
    ['03', 'Build, debug, ship'],
  ] as const
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <RevealGroup
        className="flex w-full max-w-[320px] flex-col gap-2"
        stagger={0.14}
      >
        {rows.map(([index, label]) => (
          <RevealItem
            key={index}
            className="flex items-center justify-between border-2 border-[#111] bg-[#fbf9f2] px-3 py-2.5"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111]">
              {index} · {label}
            </span>
            <span aria-hidden className="ascii text-[11px] text-[#0b0b0b]">
              →
            </span>
          </RevealItem>
        ))}
      </RevealGroup>
      <Hint>Real Reveal / RevealItem — fades + lifts 28px with a stagger once in view</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 24 */
function SectionMotionDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="w-full max-w-[360px] overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#f1eee3]">
        <div className="px-4 pt-4 text-center">
          <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111]">
            <ScrambleText text="[ 06 / TOOLKIT ]" duration={750} />
          </span>
          <p className="mt-3 font-display text-lg font-bold tracking-tight text-[#111]">
            A stack that actually ships.
          </p>
        </div>
        <div className="mt-3 -mx-2">
          <AsciiDivider index="06" label="TOOLKIT" />
        </div>
      </div>
      <Hint>Scramble resolves in ≤750ms · divider chip pops with an elastic scale</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 25 */
const heroItem = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
}

function HeroEntranceDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <motion.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } },
        }}
        className="flex w-full max-w-[300px] flex-col items-start gap-2"
      >
        <motion.span
          variants={heroItem}
          className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]"
        >
          25 / hero entrance
        </motion.span>
        <motion.p
          variants={heroItem}
          className="font-display text-xl font-black leading-tight tracking-tight text-[#111]"
        >
          AI-Native Software Engineer.
        </motion.p>
        <motion.p
          variants={heroItem}
          className="text-[12px] leading-relaxed text-[#444]"
        >
          Staggered fade and lift on load; the pixel name drops in after the boot clears.
        </motion.p>
      </motion.div>
      <div
        className="ascii-orange w-full max-w-[280px]"
        style={
          {
            '--ascii-ink': '#bf3620',
            '--ascii-ink-rgb': '191 54 32',
          } as CSSProperties
        }
      >
        <AsciiName
          text="SRIKAR"
          max={7}
          min={1.4}
          stagger={0.05}
          delay={0.5}
          className="ascii-orange"
        />
      </div>
      <Hint>Replay remounts the demo to rerun the stagger and the falling letters</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 26 */
const TIMELINE_DEMO = [
  { period: '2026 — Present', title: 'AIML Dashers' },
  { period: '2026', title: 'NASA Space Apps — 1st place' },
  { period: '2023 — 2027', title: 'B.Tech CSE · ACE Engineering College' },
] as const

function TimelineDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="relative h-[218px] w-full max-w-[350px] overflow-hidden px-2">
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: '100%' }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-[27px] top-1 w-[2px] bg-gradient-to-b from-[#111] via-[#111]/60 to-transparent"
        />
        <div className="space-y-3 py-1">
          {TIMELINE_DEMO.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.25 + i * 0.25,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative flex items-start gap-3"
            >
              <div className="relative z-10 grid h-8 w-8 shrink-0 place-items-center border-2 border-[#111] bg-[#fbf9f2] font-mono text-[10px] font-bold text-[#111]">
                {i + 1}
              </div>
              <div className="min-w-0 flex-1 border-2 border-[#111] bg-[#fbf9f2] px-3 py-2">
                <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#942513]">
                  {item.period}
                </p>
                <p className="font-display text-[13px] font-bold leading-snug text-[#111]">
                  {item.title}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <Hint>Line grows for 1.8s while milestones stagger in — press Replay to rerun</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 27 */
function CounterDemo() {
  const shown = stats.slice(0, 3)
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="grid w-full max-w-[360px] grid-cols-3 gap-2">
        {shown.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center gap-0.5 border-2 border-[#111] bg-[#fbf9f2] px-2 py-3 text-center"
          >
            <Counter
              value={stat.value}
              suffix={stat.suffix}
              className="font-display text-2xl font-black tabular-nums tracking-tight text-[#111] sm:text-3xl"
            />
            <span className="font-mono text-[8px] font-bold uppercase leading-tight tracking-[0.1em] text-[#555]">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
      <Hint>Counts up with anime.js outExpo over 1.9s when scrolled into view</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 28 */
const FILTER_ITEMS = [
  { name: 'Nova Portrait', tag: 'Frontend' },
  { name: 'ATLAS Earth', tag: 'AI / ML' },
  { name: 'RustRush 2.0', tag: 'Systems' },
  { name: 'PianoLab', tag: 'Frontend' },
] as const
const FILTER_TABS = ['All', 'Frontend', 'AI / ML', 'Systems'] as const

function FilterDemo() {
  const [tab, setTab] = useState<(typeof FILTER_TABS)[number]>('All')
  const shown =
    tab === 'All' ? FILTER_ITEMS : FILTER_ITEMS.filter((item) => item.tag === tab)

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="w-full max-w-[340px] rounded-[4px] border-2 border-[#111] bg-[#f1eee3] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className="relative min-h-8 shrink-0 overflow-hidden border-2 border-[#111] bg-[#fbf9f2] px-2 font-mono text-[8.5px] font-bold uppercase tracking-[0.08em] text-[#111] shadow-[2px_2px_0_#111]"
            >
              {tab === t && (
                <motion.span
                  layoutId="preview-filter-active"
                  className="absolute inset-0 bg-[#e2462f]"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">{t}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="mt-3 grid grid-cols-2 gap-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((item) => (
              <motion.div
                key={item.name}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="border-2 border-[#111] bg-[#fbf9f2] px-2.5 py-2"
              >
                <p className="font-display text-[12px] font-bold leading-tight text-[#111]">
                  {item.name}
                </p>
                <p className="mt-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-[#555]">
                  {item.tag}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
      <Hint>Tap a filter — the pill springs between tabs while cards enter and exit</Hint>
    </div>
  )
}

/* ---------------------------------------------------------------- 29 */
function OverlayDemo() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="relative flex h-[230px] w-full max-w-[340px] items-center justify-center overflow-hidden rounded-[4px] border-2 border-[#111] bg-[#f1eee3]">
      <div className="flex flex-col items-center gap-2.5 px-4 text-center">
        <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]">
          Command palette
        </span>
        <p className="max-w-[230px] text-[12px] leading-relaxed text-[#444]">
          Backdrop fades, panel scales and slides in, Escape closes.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-10 items-center justify-center border-2 border-[#111] bg-[#e2462f] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[3px_3px_0_#111]"
        >
          Open dialog
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            className="absolute inset-0 z-20 flex items-center justify-center p-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Close dialog backdrop"
              onClick={() => setOpen(false)}
              className="absolute inset-0 h-full w-full border-0 bg-[#0b0b0b]/55 p-0 shadow-none hover:bg-[#0b0b0b]/65"
              style={{ borderRadius: 0 }}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Preview dialog"
              data-testid="overlay-demo"
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="relative z-10 w-full max-w-[250px] border-2 border-[#111] bg-[#fbf9f2] p-4 shadow-[4px_4px_0_#111]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111]">
                  Dialog
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close dialog"
                  className="inline-flex min-h-8 items-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] shadow-none"
                >
                  Close ×
                </button>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[#333]">
                Only active while open — reduced motion collapses the durations.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------------------------------------------------------------- 30 */
function ContactFeedbackDemo() {
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const timers = useRef<number[]>([])

  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t)
      timers.current = []
    },
    []
  )

  const copyEmail = () => {
    void navigator.clipboard?.writeText(profile.email).catch(() => {})
    setCopied(true)
    const t = window.setTimeout(() => setCopied(false), 1800)
    timers.current.push(t)
  }

  const send = () => {
    if (status === 'sending') return
    setStatus('sending')
    const t = window.setTimeout(() => setStatus('sent'), 900)
    timers.current.push(t)
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex w-full max-w-[340px] flex-col gap-3 rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex min-h-10 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[2px_2px_0_#111] hover:bg-[#e2462f]"
          >
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
          <button
            type="button"
            onClick={send}
            disabled={status === 'sending'}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 border-2 border-[#111] bg-[#e2462f] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[2px_2px_0_#111]"
          >
            {status === 'sending' && (
              <span
                aria-hidden
                className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-[#111] border-t-transparent"
              />
            )}
            {status === 'sending' ? 'Sending…' : status === 'sent' ? 'Send again' : 'Send message'}
          </button>
        </div>
        <div role="status" aria-live="polite" className="min-h-[42px]">
          <AnimatePresence mode="wait">
            {copied && (
              <motion.p
                key="copied"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#942513]"
              >
                Email copied to clipboard
              </motion.p>
            )}
            {!copied && status === 'sent' && (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="border-2 border-[#111] bg-[#f1eee3] px-3 py-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#111]"
              >
                Message queued · demo only
              </motion.div>
            )}
            {!copied && status === 'idle' && (
              <motion.p
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#555]"
              >
                Status panel stays reserved so nothing jumps
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Hint>Copy confirmation, sending spinner and status panel fade — small state tweens</Hint>
    </div>
  )
}

/**
 * Renders the live demo for one numbered animation. The parent remounts this
 * component to replay entrance and one-shot animations.
 */
export function MotionDemo({
  id,
  lenisOn,
  lenisAvailable,
  onToggleLenis,
}: MotionDemoProps) {
  switch (id) {
    case 1:
      return <NovaDemo />
    case 2:
      return (
        <LenisDemo
          lenisOn={lenisOn}
          lenisAvailable={lenisAvailable}
          onToggleLenis={onToggleLenis}
        />
      )
    case 3:
      return <AsciiGridDemo />
    case 4:
      return <SkillTileDemo />
    case 5:
      return <AnsiPhotoDemo />
    case 6:
      return <AsciiArtDemo />
    case 7:
      return <GlobeDemo />
    case 8:
      return <TypewriterDemo />
    case 9:
      return <BlinkChipsDemo />
    case 10:
      return <MiniNavDemo />
    case 11:
      return <ParallaxDemo />
    case 12:
      return <ClockDemo />
    case 13:
      return <JourneyPulseDemo />
    case 14:
      return <PostArtWaveDemo />
    case 15:
      return <ProfileCardDemo />
    case 16:
      return <TiltCardDemo />
    case 17:
      return <MagneticDemo />
    case 18:
      return <ButtonDemo />
    case 19:
      return <HoverCardDemo />
    case 20:
      return <AsciiNameDemo />
    case 21:
      return <ShowMoreDemo />
    case 22:
      return <BootDemo />
    case 23:
      return <RevealDemo />
    case 24:
      return <SectionMotionDemo />
    case 25:
      return <HeroEntranceDemo />
    case 26:
      return <TimelineDemo />
    case 27:
      return <CounterDemo />
    case 28:
      return <FilterDemo />
    case 29:
      return <OverlayDemo />
    case 30:
      return <ContactFeedbackDemo />
    default:
      return null
  }
}
