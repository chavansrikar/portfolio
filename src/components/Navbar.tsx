/**
 * Navbar — identity, navigation and page position.
 *
 * Conveys: a clear front door. The monogram and name establish identity,
 * the route chips show depth without overwhelming a first-time visitor,
 * and the scroll rail plus active chip say where you are. Includes the
 * theme switch, GitHub/LinkedIn chips and the mobile drawer.
 */

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { navLinks, profile } from '@/data/site'
import { useScrollSpy } from '@/hooks/useAnimation'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { CloseIcon, GithubIcon, LinkedinIcon, MenuIcon } from './ui/icons'
import { ThemeToggle } from './ui/ThemeToggle'
import { Magnetic } from './ui/Magnetic'

const ids = navLinks.map((l) => l.id)

// The desktop header shows the primary route set; the rest of the sections
// remain reachable from the mobile drawer and Ctrl+K palette. Keeping the row
// short prevents the action chips (theme, GitHub, LinkedIn) from overflowing
// the 1280px container on standard laptop widths.
const desktopIds = new Set([
  'home',
  'about',
  'nasa',
  'piano',
  'builds',
  'skills',
  'work',
  'journey',
  'contact',
])
const desktopLinks = navLinks.filter((link) => desktopIds.has(link.id))

export function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [open, setOpen] = useState(false)
  const drawerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const active = useScrollSpy(ids)
  const { scrollYProgress } = useScroll()
  const reduced = usePrefersReducedMotion()
  const springProgress = useSpring(scrollYProgress, { stiffness: 320, damping: 38, mass: 0.5 })
  const progress = reduced ? scrollYProgress : springProgress
  // One clamped value drives both the rail and the glyph so they land together,
  // even if the spring overshoots at either end.
  const clampedProgress = useTransform(progress, (v) => Math.min(1, Math.max(0, v)))
  const runnerX = useTransform(clampedProgress, (v) => `${v * 100}%`)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // The drawer behaves as a modal: Escape closes, Tab stays inside, and focus
  // returns to the menu button when it goes away.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[data-dialog="command-palette"]')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        closeDrawer()
        return
      }
      if (e.key !== 'Tab' || !drawerRef.current) return
      const panel = drawerRef.current
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement as HTMLElement | null
      if (!current || !panel.contains(current)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && current === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const frame = requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLElement>('button:not([disabled])')?.focus()
    })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      const button = menuButtonRef.current
      if (button && button.getClientRects().length > 0) button.focus()
    }
  }, [open])

  const closeDrawer = () => {
    setOpen(false)
    const button = menuButtonRef.current
    if (button && button.getClientRects().length > 0) button.focus()
  }

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }

  // Real hrefs remain crawlable and keep modified clicks native; an ordinary
  // left-click is upgraded to an offset smooth scroll plus a hash update.
  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    event.preventDefault()
    if (open) closeDrawer()
    scrollToSection(id)
    if (window.location.hash !== `#${id}`) window.history.replaceState(null, '', `#${id}`)
  }

  return (
    <>
      {/* Scroll progress — crab rail with a deep-crab ASCII runner. */}
      <motion.div
        className="fixed left-0 top-0 z-[120] h-[3px] w-full origin-left bg-[#e2462f]"
        style={{ scaleX: clampedProgress }}
      />
      {/* A single glyph rides the progress rail — visible on every viewport. */}
      {!reduced && (
        <motion.span
          aria-hidden
          style={{ left: runnerX, color: '#942513' }}
          className="ascii pointer-events-none fixed top-0 z-[121] -translate-x-1/2 -translate-y-[3px] font-mono text-[10px] font-bold leading-none"
        >
          ◆
        </motion.span>
      )}

      <header
        data-annotate="navbar"
        className="fixed inset-x-0 top-0 z-[110] border-b-2 border-[#111] bg-[#f1eee3]"
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-[68px] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
        >
          {/* Logo — fixed-size tile so it never squeezes the row. */}
          <a
            href="#home"
            onClick={(event) => handleNavClick(event, 'home')}
            className="group flex shrink-0 items-center gap-3"
            aria-label="Back to top"
          >
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] shadow-[2px_2px_0_#111]">
              <span
                className="ascii-orange font-mono text-sm font-bold"
                style={
                  {
                    color: '#bf3620',
                    '--ascii-ink': '#bf3620',
                    '--ascii-ink-rgb': '191 54 32',
                    textShadow: '1px 1px 0 rgb(191 54 32 / 0.2)',
                  } as CSSProperties
                }
              >
                CS
              </span>
              <span className="absolute inset-0 rounded-md opacity-0 ring-2 ring-[#e2462f] transition-opacity duration-300 group-hover:opacity-100" />
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block font-display text-sm font-bold tracking-tight text-[#111]">
                {profile.name}
              </span>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]">
                AI-Native Engineer
              </span>
            </span>
          </a>

          {/* Desktop links — one evenly spaced row of identical chips. A
              transparent 2px border on every link keeps the active chip from
              shifting its neighbours when it lights up. */}
          <ul className="hidden items-center gap-1 lg:flex xl:gap-1.5">
            {desktopLinks.map((link) => (
              <li key={link.id} className="shrink-0">
                <a
                  href={`#${link.id}`}
                  onClick={(event) => handleNavClick(event, link.id)}
                  data-active={active === link.id}
                  className={`relative inline-flex min-h-11 items-center rounded-md border-2 px-2 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-200 hover:bg-[#e2462f]/40 xl:px-3 ${
                    active === link.id
                      ? 'border-[#111] bg-[#e2462f] text-[#111] shadow-[2px_2px_0_#111]'
                      : 'border-transparent text-[#111]'
                  }`}
                >
                  {link.label}
                  {active === link.id && (
                    <motion.span
                      layoutId="nav-dot"
                      className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#111]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          {/* Action chips — same 44px size, 2px border and hard shadow. */}
          <div className="flex shrink-0 items-center gap-2">
            <Magnetic strength={0.22}>
              <a
                href={profile.links.github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="GitHub profile"
                className="hidden h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-colors duration-200 hover:bg-[#e2462f] sm:grid"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
            </Magnetic>

            <Magnetic strength={0.22}>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="LinkedIn profile"
                className="hidden h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-colors duration-200 hover:bg-[#e2462f] sm:grid"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </Magnetic>

            <ThemeToggle />

            <button
              onClick={onOpenPalette}
              aria-label="Open command palette"
              className="hidden h-11 shrink-0 items-center gap-1.5 rounded-md border-2 border-[#111] bg-[#fbf9f2] px-3 font-mono text-[10px] font-bold text-[#111] shadow-[2px_2px_0_#111] transition-colors duration-200 hover:bg-[#e2462f] xl:inline-flex"
            >
              <MenuIcon className="h-4 w-4" />
              <span aria-hidden className="font-mono text-[10px]">K</span>
            </button>

            <button
              id="nav-menu-button"
              ref={menuButtonRef}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] lg:hidden"
            >
              {open ? <CloseIcon className="h-4.5 w-4.5" /> : <MenuIcon className="h-4.5 w-4.5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[125] bg-[#111]/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
            />
            <motion.nav
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              className="fixed right-0 top-0 z-[128] flex h-full w-[min(20rem,86vw)] flex-col border-l-2 border-[#111] bg-[#f1eee3] pb-[env(safe-area-inset-bottom)] lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={
                reduced ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 32 }
              }
            >
              <div className="flex items-center justify-between border-b-2 border-[#111] px-6 py-5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-[#111]">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close menu"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <ul className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
                {navLinks.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, x: reduced ? 0 : 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { delay: 0.06 + i * 0.05, ease: [0.22, 1, 0.36, 1] }
                    }
                  >
                    <a
                      href={`#${link.id}`}
                      onClick={(event) => handleNavClick(event, link.id)}
                      className="group flex w-full items-center gap-4 rounded-md px-4 py-3.5 text-left transition-colors duration-300 hover:bg-[#e2462f]/40"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#942513]">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-lg font-semibold tracking-tight text-[#111]">
                        {link.label}
                        {active === link.id && (
                          <span
                            aria-hidden
                            className="ml-2 inline-block h-1 w-1 rounded-full bg-[#e2462f] align-middle"
                          />
                        )}
                      </span>
                      <span className="ml-auto h-px w-0 bg-gradient-to-r from-[#111]/50 to-transparent transition-all duration-300 group-hover:w-10" />
                    </a>
                  </motion.li>
                ))}
              </ul>

              <div className="border-t-2 border-[#111] p-6">
                <button
                  onClick={() => {
                    closeDrawer()
                    onOpenPalette()
                  }}
                  className="mb-5 flex min-h-11 w-full items-center gap-3 rounded-md border-2 border-[#111] bg-[#fbf9f2] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-colors hover:bg-[#e2462f]"
                >
                  <MenuIcon className="h-4 w-4" />
                  Quick jump
                  <span aria-hidden className="ml-auto font-bold text-[#942513]">K</span>
                </button>
                <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#555]">
                  Find me
                </p>
                <div className="flex gap-3">
                  <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="grid h-11 w-11 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-colors hover:bg-[#e2462f]"
                    aria-label="GitHub"
                  >
                    <GithubIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={profile.links.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="grid h-11 w-11 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-colors hover:bg-[#e2462f]"
                    aria-label="LinkedIn"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
