import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { navLinks, profile } from '@/data/site'
import { useScrollSpy } from '@/hooks/useAnimation'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { CloseIcon, GithubIcon, LinkedinIcon, MenuIcon } from './ui/icons'
import { Magnetic } from './ui/Magnetic'

const ids = navLinks.map((l) => l.id)

export function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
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
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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

  const go = (id: string) => {
    closeDrawer()
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
    }
  }

  return (
    <>
      {/* Scroll progress */}
      <motion.div
        className="fixed left-0 top-0 z-[120] h-[2px] w-full origin-left bg-[color:var(--ascii-ink)]/25"
        style={{ scaleX: clampedProgress }}
      />
      {/* A single glyph rides the progress rail — visible on every viewport. */}
      {!reduced && (
        <motion.span
          aria-hidden
          style={{ left: runnerX }}
          className="ascii pointer-events-none fixed top-0 z-[121] -translate-x-1/2 -translate-y-[3px] font-mono text-[10px] leading-none opacity-70 [text-shadow:0_0_6px_rgb(var(--ascii-ink-rgb)/0.2)]"
        >
          ◆
        </motion.span>
      )}

      <header
        className={`fixed inset-x-0 top-0 z-[110] transition-all duration-500 ${
          scrolled
            ? 'border-b border-black/[0.08] bg-white/80 backdrop-blur-xl'
            : 'border-b border-transparent'
        }`}
      >
        <nav className="mx-auto flex h-[68px] w-full max-w-7xl items-center justify-between px-5 sm:px-8">
          {/* Logo */}
          <button
            onClick={() => go('home')}
            className="group flex items-center gap-3"
            aria-label="Back to top"
          >
            <span className="relative grid h-11 w-11 place-items-center rounded-lg bg-emerald-500/[0.06] ring-1 ring-emerald-600/[0.18] sm:h-10 sm:w-10">
              <span
                className="ascii font-mono text-sm font-bold"
                style={{ textShadow: '1px 1px 0 rgb(var(--ascii-ink-rgb) / 0.2)' }}
              >
                CS
              </span>
              <span className="absolute inset-0 rounded-lg opacity-0 ring-2 ring-indigo-400/30 transition-opacity duration-300 group-hover:opacity-100" />
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block font-display text-sm font-bold tracking-tight text-chalk">
                {profile.name}
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-mist">
                AI Generalist
              </span>
            </span>
          </button>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <li key={link.id}>
                <button
                  onClick={() => go(link.id)}
                  data-active={active === link.id}
                  className={`link-underline relative inline-flex min-h-11 items-center rounded-lg px-2 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors duration-300 hover:text-chalk xl:px-3.5 xl:text-[12px] xl:tracking-[0.14em] ${
                    active === link.id ? 'text-chalk' : 'text-mist'
                  }`}
                >
                  {link.label}
                  {active === link.id && (
                    <motion.span
                      layoutId="nav-dot"
                      className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[color:var(--ascii-ink)]/80"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <Magnetic strength={0.22}>
              <a
                href={profile.links.github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="GitHub profile"
                className="hidden h-11 w-11 place-items-center rounded-xl border border-black/10 bg-white/60 text-mist transition-colors duration-300 hover:border-emerald-600/25 hover:text-[color:var(--ascii-ink)]/80 sm:grid"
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
                className="hidden h-11 w-11 place-items-center rounded-xl border border-black/10 bg-white/60 text-mist transition-colors duration-300 hover:border-indigo-500/25 hover:text-indigo-600/80 sm:grid"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </Magnetic>

            <button
              onClick={onOpenPalette}
              aria-label="Open command palette"
              className="hidden h-11 items-center gap-1.5 rounded-xl border border-black/10 bg-white/60 px-3 font-mono text-[10px] text-mist transition-colors hover:border-emerald-600/25 hover:text-[color:var(--ascii-ink)]/80 xl:inline-flex"
            >
              <span aria-hidden className="ascii text-xs opacity-70">⌘</span>
              K
            </button>

            <button
              id="nav-menu-button"
              ref={menuButtonRef}
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="grid h-11 w-11 place-items-center rounded-xl border border-black/10 bg-white/70 text-chalk lg:hidden"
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
              className="fixed inset-0 z-[105] bg-white/80 backdrop-blur-sm lg:hidden"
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
              className="fixed right-0 top-0 z-[108] flex h-full w-[min(20rem,86vw)] flex-col border-l border-black/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={
                reduced ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 32 }
              }
            >
              <div className="flex items-center justify-between border-b border-black/[0.08] px-6 py-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-mist">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close menu"
                  className="grid h-11 w-11 place-items-center rounded-lg border border-black/10 bg-white/60 text-mist"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <ul className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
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
                    <button
                      onClick={() => go(link.id)}
                      className="group flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left transition-colors duration-300 hover:bg-black/[0.04]"
                    >
                      <span className="font-mono text-[10px] text-[color:var(--ascii-ink)]/70">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-lg font-semibold tracking-tight text-chalk">
                        {link.label}
                        {active === link.id && (
                          <span
                            aria-hidden
                            className="ml-2 inline-block h-1 w-1 rounded-full bg-[color:var(--ascii-ink)]/80 align-middle"
                          />
                        )}
                      </span>
                      <span className="ml-auto h-px w-0 bg-gradient-to-r from-[color:var(--ascii-ink)]/50 to-transparent transition-all duration-300 group-hover:w-10" />
                    </button>
                  </motion.li>
                ))}
              </ul>

              <div className="border-t border-black/[0.08] p-6">
                <button
                  onClick={() => {
                    closeDrawer()
                    onOpenPalette()
                  }}
                  className="mb-5 flex min-h-11 w-full items-center gap-3 rounded-xl border border-black/10 bg-white/60 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-mist transition-colors hover:border-emerald-600/25 hover:text-[color:var(--ascii-ink)]/80"
                >
                  <span aria-hidden className="ascii text-sm opacity-70">⌘</span>
                  Quick jump
                  <span aria-hidden className="ml-auto text-[color:var(--ascii-ink)]/70">K</span>
                </button>
                <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.28em] text-mist">
                  Find me
                </p>
                <div className="flex gap-3">
                  <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="grid h-11 w-11 place-items-center rounded-xl border border-black/10 bg-white/60 text-mist transition-colors hover:text-[color:var(--ascii-ink)]/80"
                    aria-label="GitHub"
                  >
                    <GithubIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={profile.links.linkedin}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="grid h-11 w-11 place-items-center rounded-xl border border-black/10 bg-white/60 text-mist transition-colors hover:text-indigo-600/80"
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
