/**
 * App — page composition and global behaviour.
 *
 * Conveys: a long-form portfolio that opens like an engineer's terminal
 * (one-time boot), then flows through every chapter in a deliberate order.
 *
 * Owns the boot-screen handoff, smooth scrolling (Lenis, desktop only),
 * lazy loading of below-the-fold sections, the command palette and the
 * opt-in edit overlay (?edit).
 */

import { lazy, Suspense, useEffect, useState } from 'react'
import Lenis from 'lenis'
import { AnimatePresence, motion } from 'framer-motion'

import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { AsciiBoot } from './components/AsciiBoot'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Impact } from './components/Impact'
import { CommandPalette } from './components/CommandPalette'
import { AsciiDivider } from './components/ui/AsciiDivider'
import { marqueeItems } from './data/site'

const About = lazy(() => import('./components/About').then((m) => ({ default: m.About })))
const Philosophy = lazy(() =>
  import('./components/Philosophy').then((m) => ({ default: m.Philosophy }))
)
const MissionLog = lazy(() =>
  import('./components/MissionLog').then((m) => ({ default: m.MissionLog }))
)
const PianoFeature = lazy(() =>
  import('./components/PianoFeature').then((m) => ({ default: m.PianoFeature }))
)
const Builds = lazy(() => import('./components/Builds').then((m) => ({ default: m.Builds })))
const Skills = lazy(() => import('./components/Skills').then((m) => ({ default: m.Skills })))
const Exploration = lazy(() =>
  import('./components/Exploration').then((m) => ({ default: m.Exploration }))
)
const Projects = lazy(() => import('./components/Projects').then((m) => ({ default: m.Projects })))
const Journey = lazy(() => import('./components/Journey').then((m) => ({ default: m.Journey })))
const Posts = lazy(() => import('./components/Posts').then((m) => ({ default: m.Posts })))
const Github = lazy(() => import('./components/Github').then((m) => ({ default: m.Github })))
const Contact = lazy(() => import('./components/Contact').then((m) => ({ default: m.Contact })))
const Footer = lazy(() => import('./components/Footer').then((m) => ({ default: m.Footer })))
const EditMode = lazy(() =>
  import('./components/EditMode').then((m) => ({ default: m.EditMode }))
)

export default function App() {
  // Only run the boot sequence on a fresh visit — reloads skip straight
  // to the site. `?boot` forces it for demos.
  const [paletteOpen, setPaletteOpen] = useState(false)
  // Load the edit overlay only when the owner asks for it (`?edit`) or has
  // local drafts to replay. Regular visitors never download it.
  const [editMode] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return (
        new URLSearchParams(window.location.search).has('edit') ||
        !!localStorage.getItem('portfolio-edit-overrides-v1')
      )
    } catch {
      return false
    }
  })
  const [loading, setLoading] = useState(() => {
    if (typeof window === 'undefined') return true
    try {
      if (new URLSearchParams(window.location.search).has('boot')) return true
      return sessionStorage.getItem('srikar:booted') !== '1'
    } catch {
      return true
    }
  })

  // Smooth scrolling with Lenis, driven from a rAF loop.
  // Disabled on touch devices so native momentum scrolling stays intact.
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    })

    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [])

  // Lock scroll while the boot screen is up.
  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [loading])

  const finishBoot = () => {
    try {
      sessionStorage.setItem('srikar:booted', '1')
    } catch {
      /* storage unavailable */
    }
    setLoading(false)
  }

  return (
    <>
      <AnimatePresence>
        {loading && <AsciiBoot onDone={finishBoot} />}
      </AnimatePresence>

      <Navbar onOpenPalette={() => setPaletteOpen(true)} />
      <CommandPalette
        open={paletteOpen}
        onOpen={() => setPaletteOpen(true)}
        onClose={() => setPaletteOpen(false)}
      />

      <main>
        <Hero ready={!loading} />
        <Impact />

        {/* Static keyword strip — same keywords, no motion */}
        <div
          data-annotate="keyword-strip"
          data-testid="keyword-strip"
          className="border-y border-black/[0.06] bg-white/60 px-3 py-2.5 sm:px-6 sm:py-4"
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1.5 sm:gap-x-3 sm:gap-y-2">
            {marqueeItems.map((item, i) => (
              <li key={item} className="flex items-center gap-1.5 sm:gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#111]/70 sm:text-xs sm:tracking-[0.14em]">
                  {item}
                </span>
                {i < marqueeItems.length - 1 && (
                  <span aria-hidden className="ascii text-[9px] leading-none text-[#111]/50">
                    ░
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <AsciiDivider index="01" label="ABOUT" />

        <Suspense fallback={<SectionFallback />}>
          <About />
          <AsciiDivider index="02" label="PHILOSOPHY" />
          <Philosophy />
          <AsciiDivider index="03" label="MISSION LOG" />
          <MissionLog />
          <AsciiDivider index="04" label="PIANOLAB" />
          <PianoFeature />
          <AsciiDivider index="05" label="LATEST BUILDS" />
          <Builds />
          <AsciiDivider index="06" label="TOOLKIT" />
          <Skills />
          <AsciiDivider index="07" label="EXPLORATION" />
          <Exploration />
          <AsciiDivider index="08" label="WORK" />
          <Projects />
          <AsciiDivider index="09" label="JOURNEY" />
          <Journey />
          <AsciiDivider index="10" label="WRITING" />
          <Posts />
          <AsciiDivider index="11" label="CODE" />
          <Github />
          <AsciiDivider index="12" label="CONTACT" />
          <Contact />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>

      {editMode && (
        <Suspense fallback={null}>
          <EditMode />
        </Suspense>
      )}
    </>
  )
}

function SectionFallback() {
  const reduced = usePrefersReducedMotion()
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <motion.div
        animate={reduced ? undefined : { opacity: [0.25, 1, 0.25] }}
        transition={reduced ? undefined : { duration: 1.4, repeat: Infinity }}
        className="flex flex-col items-center gap-2"
      >
        <span className="ascii text-[11px] tracking-[0.16em] text-[#111]/60">
          ▓▓▓▒▒░░░
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-[#111]/40">
          mounting modules
        </span>
      </motion.div>
    </div>
  )
}