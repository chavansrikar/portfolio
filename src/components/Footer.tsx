import { useEffect, useRef, useState, type RefObject } from 'react'
import { motion } from 'framer-motion'
import { profile } from '@/data/site'
import { toAscii } from '@/lib/ascii'
import { Marquee } from './ui/Marquee'
import {
  ArrowUpRightIcon,
  GithubIcon,
  HuggingFaceIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
} from './ui/icons'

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
  ]

  return (
    <footer ref={footerRef} className="relative overflow-hidden border-t border-black/[0.08] bg-white/80">
      {/* Giant ASCII name */}
      <div className="pointer-events-none relative overflow-hidden py-8 opacity-[0.04]">
        <div
          className="ascii whitespace-pre text-center text-[color:var(--ascii-ink)]"
          style={{ fontSize: 'clamp(5px, 1.5vw, 14px)' }}
        >
          {nameArt.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      </div>

      <Marquee
        items={['Let’s build something', 'AI / ML', 'Computer Vision', 'Full-Stack', 'Available for work']}
        className="border-y border-black/[0.08] py-3"
      />

      <div className="mx-auto w-full max-w-7xl px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-12 sm:px-8">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-[1.4fr_1fr_1fr] md:gap-x-10 md:gap-y-0">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-black/[0.04]">
                <span className="font-mono text-sm font-bold text-[color:var(--ascii-ink)]/80">CS</span>
              </span>
              <div>
                <div className="font-display text-base font-bold tracking-tight text-chalk">
                  {profile.name}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                  {profile.role}
                </div>
              </div>
            </div>
            <p className="max-w-sm text-[13px] leading-relaxed text-mist/80">
              Aspiring entrepreneur and AI generalist working across computer vision,
              deep learning and LLM tooling — shipping prototypes fast and products
              properly.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] text-mist/70">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-[color:var(--ascii-ink)]/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--ascii-ink)]/80" />
              </span>
              <span>Local time (IST)</span>
              <span className="tabular-nums text-chalk">{time}</span>
            </div>
          </div>

          {/* Nav */}
          <div>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
              Navigate
            </h3>
            <ul className="space-y-0.5">
              {[
                ['About', 'about'],
                ['Builds', 'builds'],
                ['Skills', 'skills'],
                ['Work', 'work'],
                ['Journey', 'journey'],
                ['Posts', 'posts'],
                ['GitHub', 'github'],
                ['Contact', 'contact'],
              ].map(([label, id]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById(id)
                      if (el)
                        window.scrollTo({
                          top: el.getBoundingClientRect().top + window.scrollY - 72,
                          behavior: 'smooth',
                        })
                    }}
                    className="link-underline inline-flex min-h-10 items-center font-mono text-[12px] text-mist transition-colors hover:text-chalk"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
              Elsewhere
            </h3>
            <ul className="space-y-0.5">
              {links.map((l) => {
                const Icon = l.icon
                return (
                  <li key={l.name}>
                    <a
                      href={l.href}
                      target={l.href.startsWith('mailto') ? undefined : '_blank'}
                      rel="noreferrer noopener"
                      className="group inline-flex min-h-10 max-w-full items-center gap-2 font-mono text-[12px] text-mist transition-colors hover:text-chalk"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-[color:var(--ascii-ink)]/75" />
                      <span>{l.name}</span>
                      <ArrowUpRightIcon className="hidden h-3 w-3 shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-60 sm:block" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-black/[0.08] pt-6 sm:flex-row">
          <p className="text-center font-mono text-[10px] text-mist/60 sm:text-left">
            © {new Date().getFullYear()} {profile.name}. Built with React, Tailwind,
            Framer Motion &amp; anime.js.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="font-mono text-[10px] text-mist/50">
              Made in Bhongir, India
            </span>
            <span className="h-3 w-px bg-black/15" />
            <span className="font-mono text-[10px] text-mist/50">
              <span className="text-rose-600/70">♥</span> &amp; a lot of coffee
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
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      initial={false}
      animate={{
        opacity: show ? 1 : 0,
        scale: show ? 1 : 0.7,
        pointerEvents: show ? 'auto' : 'none',
      }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Back to top"
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      className="group fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-[calc(1.5rem+env(safe-area-inset-right))] z-[100] grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white/95 text-mist shadow-[0_8px_30px_-10px_rgba(15,23,42,0.35)] backdrop-blur-md transition-colors duration-300 hover:border-emerald-600/30 hover:text-[color:var(--ascii-ink)]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ascii-ink)]"
    >
      <span className="absolute inset-0 rounded-full bg-emerald-500/0 blur-md transition-all duration-500 group-hover:bg-emerald-500/10" />
      <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5m-7 7 7-7 7 7" />
      </svg>
    </motion.button>
  )
}
