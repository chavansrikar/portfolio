import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { profile } from '@/data/site'
import { toAscii } from '@/lib/ascii'
import {
  ArrowUpRightIcon,
  GithubIcon,
  HuggingFaceIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
} from './ui/icons'

/** Cream chip with a 2px ink border, hard shadow and a 44px tap target. */
const chipClass =
  'inline-flex min-h-11 items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#111] shadow-[2px_2px_0_#111] transition-colors duration-200 hover:bg-[#ffd400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] sm:text-xs'

const keywords = [
  'Let’s build something',
  'AI / ML',
  'Computer Vision',
  'Full-Stack',
  'Available for work',
] as const

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth'
}

/** native href stays the fallback; this only adds an offset smooth scroll. */
function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - 72,
    behavior: scrollBehavior(),
  })
}

export function Footer() {
  const footerRef = useRef<HTMLElement>(null)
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
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  const nameArt = toAscii(profile.name)

  const links = [
    { name: 'GitHub', href: profile.links.github, icon: GithubIcon },
    { name: 'LinkedIn', href: profile.links.linkedin, icon: LinkedinIcon },
    { name: 'Instagram', href: profile.links.instagram, icon: InstagramIcon },
    { name: 'Hugging Face', href: profile.links.huggingface, icon: HuggingFaceIcon },
    { name: 'Email', href: profile.links.email, icon: MailIcon },
  ] as const

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      className="relative overflow-hidden border-t-2 border-[#111] bg-[#f1eee3] text-[#111]"
    >
      {/* Giant ASCII name */}
      <div className="pointer-events-none relative overflow-hidden py-8 opacity-[0.05]">
        <div
          className="ascii whitespace-pre text-center text-[color:var(--ascii-ink)]"
          style={
            {
              fontSize: 'clamp(5px, 1.5vw, 14px)',
              '--ascii-ink': '#111111',
              '--ascii-ink-rgb': '17 17 17',
            } as CSSProperties
          }
        >
          {nameArt.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      </div>

      {/* Static, wrapped keyword row — no ticker, no duplicated text. */}
      <div className="border-y-2 border-[#111] bg-[#fbf9f2]/50 px-4 py-3">
        <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-2 text-center sm:gap-x-3">
          {keywords.map((keyword, i) => (
            <li key={keyword} className="flex items-center gap-2 sm:gap-3">
              <span className="rounded-sm border border-[#111] bg-[#fffdf5] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111] sm:text-[11px]">
                {keyword}
              </span>
              {i < keywords.length - 1 && (
                <span aria-hidden="true" className="font-mono text-[10px] leading-none text-[#a07800]">
                  ◆
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-12 sm:px-8">
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr] md:gap-x-10 md:gap-y-0">
          {/* Brand — full width on phones, one column again from md. */}
          <div className="min-w-0 sm:col-span-2 md:col-span-1">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] shadow-[2px_2px_0_#111]">
                <span className="font-mono text-sm font-bold text-[#ff6b1a]">CS</span>
              </span>
              <div>
                <div className="font-display text-base font-bold tracking-tight text-[#111]">
                  {profile.name}
                </div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
                  {profile.role}
                </div>
              </div>
            </div>
            <p className="max-w-sm break-words text-[13px] leading-relaxed text-[#444]">
              Aspiring entrepreneur and AI generalist working across computer vision,
              deep learning and LLM tooling — shipping prototypes fast and products
              properly.
            </p>
            <div
              className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase text-[#555]"
              style={{ '--ascii-ink-rgb': '255 212 0' } as CSSProperties}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full border border-[#111] bg-[#ffd400]/70" />
                <span className="relative inline-flex h-2 w-2 rounded-full border border-[#111] bg-[#ffd400]" />
              </span>
              <span>Local time (IST)</span>
              <span className="tabular-nums text-[#111]">{time}</span>
            </div>
          </div>

          {/* Navigate — real anchors, so every section is crawlable. */}
          <div className="min-w-0">
            <h2 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
              Navigate
            </h2>
            <nav aria-label="Footer navigation">
              <ul className="flex flex-wrap gap-2">
                {(
                  [
                    ['About', 'about'],
                    ['Builds', 'builds'],
                    ['Skills', 'skills'],
                    ['Work', 'work'],
                    ['Journey', 'journey'],
                    ['Posts', 'posts'],
                    ['GitHub', 'github'],
                    ['Contact', 'contact'],
                  ] as const
                ).map(([label, id]) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(event) => {
                        // Keep new-tab / modified clicks native; JS only
                        // upgrades an ordinary click to an offset smooth scroll.
                        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                          return
                        event.preventDefault()
                        scrollToSection(id)
                        if (window.location.hash !== `#${id}`)
                          window.history.replaceState(null, '', `#${id}`)
                      }}
                      className={chipClass}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Elsewhere — boxed chips that wrap on narrow screens. */}
          <div className="min-w-0">
            <h2 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
              Elsewhere
            </h2>
            <ul className="flex flex-wrap gap-2">
              {links.map((l) => {
                const Icon = l.icon
                const external = !l.href.startsWith('mailto')
                return (
                  <li key={l.name}>
                    <a
                      href={l.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer noopener' : undefined}
                      aria-label={
                        external
                          ? `${l.name} — opens in a new tab`
                          : `Email ${profile.name}`
                      }
                      className={`${chipClass} gap-2`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{l.name}</span>
                      {external && (
                        <ArrowUpRightIcon className="h-3 w-3 shrink-0 opacity-60" />
                      )}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t-2 border-[#111] pt-6 sm:flex-row">
          <p className="text-center font-mono text-[10px] text-[#555] sm:text-left">
            © {new Date().getFullYear()} {profile.name}. Built with React, Tailwind,
            Framer Motion &amp; anime.js.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="font-mono text-[10px] text-[#555]">
              Made in Bhongir, India
            </span>
            <span className="h-3 w-px bg-[#111]/30" />
            <span className="font-mono text-[10px] text-[#555]">
              <span className="text-[#ff6b1a]">♥</span> &amp; a lot of coffee
            </span>
          </div>
        </div>
      </div>

      {/* Back to top */}
      <BackToTop footerRef={footerRef} />
    </footer>
  )
}

function BackToTop({ footerRef }: { footerRef: RefObject<HTMLElement | null> }) {
  const [show, setShow] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    // Only surface the FAB once the footer is in view, so it can never sit
    // over tap targets in the sections above.
    const update = () => {
      const footer = footerRef.current
      if (!footer) {
        setShow(false)
        return
      }
      const rect = footer.getBoundingClientRect()
      setShow(window.scrollY > 900 && rect.top < window.innerHeight && rect.bottom > 0)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [footerRef])

  return (
    <motion.button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      initial={false}
      animate={{
        opacity: show ? 1 : 0,
        scale: show ? 1 : 0.7,
        pointerEvents: show ? 'auto' : 'none',
      }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Back to top"
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      className="group fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-[calc(1.5rem+env(safe-area-inset-right))] z-[100] grid h-11 w-11 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[4px_4px_0_#111] transition-colors duration-300 hover:bg-[#ffd400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
    >
      <span className="absolute inset-0 rounded-md bg-[#ffd400]/0 blur-md transition-all duration-500 group-hover:bg-[#ffd400]/40" />
      <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5m-7 7 7-7 7 7" />
      </svg>
    </motion.button>
  )
}
