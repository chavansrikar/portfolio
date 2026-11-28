import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Reveal } from './Reveal'
import { ScrambleText } from './ScrambleText'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  id: string
  index: string
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  className?: string
}

/** Consistent section shell: cream grid paper and one left-aligned header rhythm. */
export function Section({
  id,
  index,
  eyebrow,
  title,
  description,
  children,
  className = '',
}: Props) {
  const [status, setStatus] = useState<'copied' | 'hash' | null>(null)
  const copied = status === 'copied'
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(() => setStatus(null), 1600)
    return () => window.clearTimeout(timer)
  }, [status])

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      // Clipboard unavailable or denied: use the hash and report that instead.
      window.location.hash = id
      setStatus('hash')
    }
  }

  return (
    <section
      id={id}
      className={`section-shell relative scroll-mt-24 border-b-2 border-[#111] bg-[#f1eee3] text-[#111] ${className}`}
    >
      {/* Graph-paper grid, the same quiet 34px rule used by the mission log. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(17,17,17,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.07) 1px, transparent 1px)',
          backgroundSize: '34px 34px',
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl px-[var(--space-4)] sm:px-[var(--space-8)]">
        <Reveal>
          {/*
            Header order is fixed: index + eyebrow on one mono row, heading,
            description, static rule. Every row shares the same left edge and
            the same flex gap, so no decorative glyph is needed to align them.
          */}
          <div className="section-shell__header relative">
            <div className="section-shell__meta flex flex-wrap items-center gap-[var(--space-2)] sm:flex-nowrap sm:gap-[var(--space-3)]">
              <span className="ui-chip shrink-0 whitespace-nowrap border-2 bg-[#fbf9f2] font-mono text-[9px] uppercase tracking-[0.18em] text-[#111] sm:text-[10px]">
                <ScrambleText text={`[${index}]`} duration={520} />
                <ScrambleText text={eyebrow} duration={620} />
              </span>

              <div className="flex flex-wrap items-center gap-[var(--space-2)] sm:ml-auto sm:gap-[var(--space-3)]">
                <button
                  type="button"
                  onClick={copyLink}
                  aria-label={`Copy link to ${eyebrow} section`}
                  title={`Copy link to ${eyebrow}`}
                  className={`ui-chip grid h-[var(--space-12)] w-[var(--space-12)] shrink-0 place-items-center bg-[#fbf9f2] font-mono text-[11px] transition-transform hover:-translate-y-0.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400] ${
                    copied
                      ? 'bg-[#ffd400] text-[#111]'
                      : 'bg-[#fbf9f2] text-[#111] hover:bg-[#ffd400]'
                  }`}
                >
                  <span aria-hidden>{copied ? '✓' : '#'}</span>
                </button>
                <span className="ui-chip inline-flex items-center gap-[var(--space-2)] border-2 bg-[#ffd400] font-mono text-[8px] uppercase tracking-[0.14em] text-[#111]">
                  <span className="h-1.5 w-1.5 animate-blink bg-[#111]" />
                  section.{index} · live
                </span>
                <span className="sr-only" aria-live="polite">
                  {status === 'copied'
                    ? `Link to ${eyebrow} copied`
                    : status === 'hash'
                      ? `Link to ${eyebrow} added to the address bar`
                      : ''}
                </span>
              </div>
            </div>

            <motion.h2
              className="section-shell__heading max-w-4xl font-bold tracking-tight"
              initial={reduced ? false : { y: '0.28em', opacity: 0 }}
              whileInView={reduced ? undefined : { y: 0, opacity: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              {title}
            </motion.h2>

            {description && <p className="section-shell__body max-w-2xl">{description}</p>}

            {/* Static ink rule — no end glyphs, no sweep, no marquee. */}
            <div aria-hidden className="section-shell__rule" />
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  )
}
