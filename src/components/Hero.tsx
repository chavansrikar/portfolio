/**
 * Hero — the first screen.
 *
 * Conveys: I am an AI-native software engineer who frames problems, builds
 * with agents and validates like an engineer. The passport portrait makes
 * it personal; the ASCII name makes it playful and crafted.
 *
 * Contains the availability badge, ASCII name wave, typewriter roles,
 * primary CTAs, passport profile card, terminal self-portrait and the
 * cursor-reactive glyph field.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { profile, roles } from '@/data/site'
import { AsciiName } from './ui/AsciiName'
import { AsciiGridField } from './AsciiGridField'
import { ProfileCard } from './ProfileCard'
import { Button } from './ui/Button'
import { Magnetic } from './ui/Magnetic'
import {
  ArrowRightIcon,
  GithubIcon,
  LocationIcon,
  SparklesIcon,
} from './ui/icons'

function Typewriter({ words }: { words: readonly string[] }) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const word = words[index]
    const full = word

    if (!deleting && text === full) {
      const t = setTimeout(() => setDeleting(true), 1600)
      return () => clearTimeout(t)
    }
    if (deleting && text === '') {
      setDeleting(false)
      setIndex((i) => (i + 1) % words.length)
      return
    }

    const speed = deleting ? 45 : 85
    const t = setTimeout(() => {
      setText((prev) =>
        deleting ? full.slice(0, prev.length - 1) : full.slice(0, prev.length + 1)
      )
    }, speed)

    return () => clearTimeout(t)
  }, [text, deleting, index, words, reduced])

  return (
    <span className="text-[#111]" data-edit-skip>
      <span aria-hidden className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#e2462f] align-middle" />
      {reduced ? words[0] : text}
      <span className="ascii ml-0.5 inline-block animate-blink">▊</span>
    </span>
  )
}

export function Hero({ ready = true }: { ready?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [0, 140])
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94])
  const artY = useTransform(scrollYProgress, [0, 1], [0, -80])

  // Scroll-linked motion values must be frozen explicitly: MotionConfig only
  // suppresses transform animations, not MotionValues driven by scroll.
  const heroStyle = reduced ? { y: 0, opacity: 1, scale: 1 } : { y, opacity, scale }
  const artStyle = reduced ? { y: 0 } : { y: artY }

  // Every decorative glyph in the hero inherits near-black ink from this
  // scope; the name wrapper below overrides both tokens with deep crab.
  const inkStyle = {
    '--ascii-ink': '#111111',
    '--ascii-ink-rgb': '17 17 17',
  } as CSSProperties

  return (
    <section
      id="home"
      data-annotate="hero"
      ref={ref}
      style={inkStyle}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#f1eee3] pt-28 pb-20 text-[#111] sm:pt-32"
    >
      {/* Background layers */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[#f1eee3]" />
        {/* graph-paper grid */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.07) 1px, transparent 1px)',
            backgroundSize: '34px 34px',
          }}
        />
        {/* The animated glyph field lives only in the right half on desktop,
            fading out toward the name column so the ASCII name stays crisp.
            Hidden entirely on phones where the name occupies full width. */}
        <div
          aria-hidden
          data-annotate="hero-grid"
          className="pointer-events-none absolute right-0 top-0 hidden h-full w-1/2 sm:block"
          style={{
            filter: 'grayscale(1) brightness(0)',
            opacity: 0.18,
            maskImage: 'linear-gradient(90deg, transparent, #000 45%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 45%)',
          }}
        >
          <AsciiGridField />
        </div>
        <motion.div
          style={artStyle}
          className="absolute -left-32 top-[-10%] h-[34rem] w-[34rem] rounded-full bg-[#e2462f]/25 blur-[130px]"
        />
        <div className="absolute bottom-[-12%] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[#e2462f]/10 blur-[130px]" />
        <div className="absolute inset-0 noise opacity-[0.08] mix-blend-overlay" />

        {/* Periodic CRT scan band */}
        <div className="hero-scan absolute inset-x-0 h-28" />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#f1eee3]" />
      </div>

      <motion.div
        style={heroStyle}
        className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:gap-8"
      >
        {/* Left column — one 24px rhythm from badge through meta. */}
        <div className="flex min-w-0 flex-col items-start gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ '--ascii-ink-rgb': '226 70 47' } as CSSProperties}
            className="inline-flex items-center gap-2.5 border-2 border-[#111] bg-[#fbf9f2] px-4 py-2 shadow-[3px_3px_0_#111]"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full border border-[#111] bg-[#e2462f]/60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[#111] bg-[#e2462f]" />
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#111] sm:text-[11px]">
              Available for collaborations
            </span>
          </motion.div>

          {/* ASCII name — each letter drops in after the boot screen clears.
              The extrusion is kept as a quiet inline shadow instead of the
              louder layered 3D/glitch utilities. `ascii-orange` is the hook
              that paints this name in #bf3620 while the fall animation runs. */}
          <div
            className="ascii-orange w-full max-w-full min-w-0"
            style={
              {
                '--ascii-ink': '#bf3620',
                '--ascii-ink-rgb': '191 54 32',
                textShadow:
                  '1px 1px 0 rgb(191 54 32 / 0.22), 2px 2px 0 rgb(191 54 32 / 0.1)',
              } as CSSProperties
            }
          >
            <AsciiName
              text={profile.name}
              max={13}
              min={2.4}
              stagger={0.03}
              delay={0.04}
              play={ready}
              className="ascii-orange"
            />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl text-4xl font-black leading-[1.15] tracking-[-0.035em] text-[#111] sm:text-5xl lg:text-[3.9rem]"
          >
            AI-Native <span className="accent-underline">Software Engineer</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="max-w-xl text-base leading-relaxed text-[#333] sm:text-lg"
          >
            Building intelligent software, exploring hardware and turning ideas into working
            systems. I frame the problem, architect a solution, build and debug it — using{' '}
            <span className="font-semibold text-[#111]">AI agents</span> to accelerate the loop,
            not to replace engineering judgment.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.8 }}
            className="flex items-center gap-2 font-mono text-sm sm:text-base"
          >
            <span className="font-bold text-[#942513]">&gt;</span>
            <Typewriter words={roles} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.74, duration: 0.8 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Magnetic strength={0.28}>
              <Button
                href="#builds"
                onClick={(event) => {
                  if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return
                  event.preventDefault()
                  scrollToSection('builds')
                  if (window.location.hash !== '#builds')
                    window.history.replaceState(null, '', '#builds')
                }}
              >
                <SparklesIcon className="h-4 w-4" />
                See latest builds
              </Button>
            </Magnetic>
            <Magnetic strength={0.28}>
              <Button
                href={profile.links.github}
                target="_blank"
                rel="noreferrer noopener"
                variant="ghost"
              >
                <GithubIcon className="h-4 w-4" />
                GitHub
                <ArrowRightIcon className="h-3.5 w-3.5 opacity-70" />
              </Button>
            </Magnetic>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.82, duration: 0.8 }}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#444]"
          >
            <a
              href="#piano"
              className="inline-flex items-center gap-1.5 border-b-2 border-[#111] pb-0.5 text-[#111] transition-colors hover:text-[#942513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
            >
              <span aria-hidden className="ascii text-[#942513]">♫</span>
              Featured → PianoLab
            </a>
            <a
              href="#philosophy"
              className="inline-flex items-center gap-1.5 border-b-2 border-[#111] pb-0.5 text-[#111] transition-colors hover:text-[#942513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
            >
              <span aria-hidden className="ascii text-[#942513]">›</span>
              How I engineer
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#444]"
          >
            <span className="flex items-center gap-2">
              <LocationIcon className="h-3.5 w-3.5 text-[#111]" />
              {profile.location}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#e2462f]" />
              {profile.company}
            </span>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 border-b-2 border-[#111] pb-0.5 transition-colors hover:text-[#942513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
            >
              LinkedIn
              <ArrowRightIcon className="h-3 w-3" aria-hidden />
            </a>
            <a
              href={profile.links.email}
              className="inline-flex items-center gap-1.5 border-b-2 border-[#111] pb-0.5 transition-colors hover:text-[#942513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
            >
              Email
              <ArrowRightIcon className="h-3 w-3" aria-hidden />
            </a>
          </motion.div>
        </div>

        {/* Right column — profile photo (ASCII on hover) + terminal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto flex w-full min-w-0 max-w-md flex-col items-center gap-6 lg:max-w-none"
        >
          <ProfileCard />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.8 }}
            className="relative w-full"
          >
            <TerminalCard />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}

function TerminalCard() {
  const lines = [
    { p: '~', t: 'whoami', o: 'ai-native-software-engineer' },
    { p: '~', t: 'cat focus.txt', o: 'agentic-systems | vision | full-stack | audio' },
    { p: '~', t: 'ls ./experiments', o: 'pianolab · atlas-earth · ngpme' },
    { p: '~', t: 'echo $WORKFLOW', o: 'frame → architect → build → validate' },
    { p: '~', t: 'git commit -m "build to understand"', o: '✔ system shipped' },
  ]

  return (
    <div
      data-annotate="hero-terminal"
      className="scanline relative overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[4px_4px_0_#111]"
    >
      <div className="flex items-center gap-1.5 border-b-2 border-[#111] px-4 py-3 sm:px-5">
        <span className="h-2.5 w-2.5 rounded-full border border-[#111] bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full border border-[#111] bg-[#e2462f]" />
        <span className="h-2.5 w-2.5 rounded-full border border-[#111] bg-[#28c840]" />
        <span className="ml-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
          srikar@ai — zsh
        </span>
      </div>

      <div className="space-y-2.5 px-4 py-5 font-mono text-[11px] leading-relaxed sm:px-5 sm:text-[12.5px]">
        {lines.map((l, i) => (
          <motion.div
            key={l.t}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.85 + i * 0.10, duration: 0.4 }}
            className="flex flex-wrap gap-x-2"
          >
            <span className="font-bold text-[#111]">{l.p}</span>
            <span className="font-bold text-[#111]">{l.t}</span>
            <span className="text-[#942513]">→</span>
            <span
              className={
                i === lines.length - 1
                  ? 'bg-[#e2462f] px-1 font-bold text-[#111]'
                  : 'text-[#333]'
              }
            >
              {l.o}
            </span>
          </motion.div>
        ))}
        <div className="flex gap-2 pt-1">
          <span className="font-bold text-[#111]">❯</span>
          <span className="inline-block h-4 w-2 animate-blink bg-[#111]" />
        </div>
      </div>
    </div>
  )
}

function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - 72,
    behavior: reduced ? 'auto' : 'smooth',
  })
}
