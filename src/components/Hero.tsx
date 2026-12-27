/**
 * Hero — the first screen.
 *
 * Conveys: I am an AI-native software engineer who frames problems, builds
 * with agents and validates like an engineer. The passport portrait makes
 * it personal; the pixel-perfect ASCII name beneath it makes it playful and
 * crafted.
 *
 * Contains the typewriter proof line of verified project wins, primary CTAs,
 * passport profile card with the ASCII name under it, and the cursor-reactive
 * glyph field.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { profile, projectWins } from '@/data/site'
import { AsciiName } from './ui/AsciiName'
import { AsciiGridField } from './AsciiGridField'
import { ProfileCard } from './ProfileCard'
import { Button } from './ui/Button'
import { Magnetic } from './ui/Magnetic'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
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
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#f1eee3] pt-[82px] pb-1 text-[#111] sm:pt-32 sm:pb-20"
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
            fading in behind the portrait and the pixel wordmark beneath it.
            Hidden entirely on phones where the column stacks below the copy. */}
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

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#f1eee3]" />
      </div>

      <motion.div
        style={heroStyle}
        className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] items-start gap-x-3 px-4 sm:items-center sm:gap-x-6 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:gap-8"
      >
        {/* Left column — one 24px rhythm. */}
        <div className="flex min-w-0 flex-col items-start gap-2 sm:gap-4 lg:gap-6">
          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl text-[clamp(1.35rem,6vw,1.9rem)] font-black leading-[1.14] tracking-[-0.035em] text-[#111] sm:text-4xl md:text-5xl lg:text-[3.9rem]"
          >
            AI-Native <span className="accent-underline">Software Engineer</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="max-w-xl text-[11.5px] leading-[1.5] text-[#333] sm:text-[15px] md:text-base lg:text-lg lg:leading-relaxed"
          >
            <span className="sm:hidden">
              Building intelligent software, exploring hardware and turning ideas into working
              systems.
            </span>
            <span className="hidden sm:inline">
              Building intelligent software, exploring hardware and turning ideas into working
              systems. I frame the problem, architect a solution, build and debug it — using{' '}
              <span className="font-semibold text-[#111]">AI agents</span> to accelerate the loop,
              not to replace engineering judgment.
            </span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.8 }}
            data-hero-proof
            className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] leading-snug sm:gap-2 sm:text-sm md:text-base"
          >
            <span className="font-bold text-[#942513]">&gt;</span>
            <Typewriter words={projectWins} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.74, duration: 0.8 }}
            className="flex flex-wrap items-center gap-2 sm:gap-3"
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
                <SparklesIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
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
                <GithubIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                GitHub
                <ArrowRightIcon className="h-3 w-3 opacity-70 sm:h-3.5 sm:w-3.5" />
              </Button>
            </Magnetic>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.82, duration: 0.8 }}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#444] sm:gap-x-5 sm:gap-y-2 sm:text-[10px] sm:tracking-[0.16em]"
          >
            <a
              href="#nasa"
              className="inline-flex items-center gap-1.5 border-b-2 border-[#111] pb-0.5 text-[#111] transition-colors hover:text-[#942513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
            >
              <span aria-hidden className="ascii text-[#942513]">★</span>
              NASA 2026 · 1st place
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
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[8px] font-bold uppercase tracking-[0.08em] text-[#444] sm:gap-x-6 sm:gap-y-2 sm:text-[11px] sm:tracking-[0.16em]"
          >
            <span className="flex items-center gap-1.5 sm:gap-2">
              <LocationIcon className="h-3 w-3 text-[#111] sm:h-3.5 sm:w-3.5" />
              {profile.location}
            </span>
            <span className="flex items-center gap-1.5 sm:gap-2">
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
              <ArrowRightIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden />
            </a>
            <a
              href={profile.links.email}
              className="inline-flex items-center gap-1.5 border-b-2 border-[#111] pb-0.5 transition-colors hover:text-[#942513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2462f]"
            >
              Email
              <ArrowRightIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden />
            </a>
          </motion.div>
        </div>

        {/* Right column — profile photo with the pixel-perfect ASCII name
            sitting directly beneath it. `ascii-orange` paints the name in
            #bf3620 while each letter drops in after the boot clears. */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto flex w-full min-w-0 max-w-md flex-col items-center gap-2.5 sm:gap-4 lg:max-w-none lg:gap-5"
        >
          <ProfileCard />
          <div
            data-annotate="hero-name"
            className="ascii-orange w-full max-w-[20rem] sm:max-w-[22rem] lg:max-w-[25rem]"
            style={
              {
                '--ascii-ink': '#bf3620',
                '--ascii-ink-rgb': '191 54 32',
              } as CSSProperties
            }
          >
            <AsciiName
              text={profile.name}
              max={8}
              min={1.2}
              stagger={0.03}
              delay={0.04}
              play={ready}
              className="ascii-orange min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
            />
          </div>
        </motion.div>

        {/* Mobile-only bridge to the newest core project. Fills the empty
            space under the two-column hero instead of leaving a tall gap. */}
        <a
          href="https://rust-power-showcase.vercel.app"
          target="_blank"
          rel="noreferrer noopener"
          data-annotate="hero-rustrush"
          className="group col-span-2 mt-2 flex items-center gap-3 border-2 border-[#111] bg-[#fbf9f2] px-3 py-2 shadow-[3px_3px_0_#111] transition-colors hover:bg-[#f1eee3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:hidden"
        >
          <span
            aria-hidden
            className="ascii grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#e2462f] font-mono text-xl leading-none shadow-[2px_2px_0_#111]"
          >
            🦀
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#444]">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e2462f]" />
              Core project · real-time
            </span>
            <span className="mt-0.5 block font-display text-[13px] font-bold leading-tight text-[#111]">
              RustRush 2.0{' '}
              <span className="font-mono text-[9px] font-normal uppercase tracking-[0.08em] text-[#444]">
                Rust → WASM
              </span>
            </span>
            <span className="mt-0.5 block font-mono text-[9px] leading-snug text-[#333]">
              3D Ferris Reactor, ownership lab &amp; playable demos.
            </span>
          </span>
          <ArrowUpRightIcon
            aria-hidden
            className="h-4 w-4 shrink-0 text-[#111] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      </motion.div>
    </section>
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
