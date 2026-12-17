/**
 * Section — shared section shell: number, eyebrow, title, description, rule
 * and copy-link control.
 *
 * Conveys: every chapter belongs to one system. The numbered header, scramble
 * title and draw-on-scroll rule make a long page feel authored.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react'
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
  /** Feature id for the built-in edit mode (`?edit`). */
  feature?: string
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
  feature,
}: Props) {
  const [status, setStatus] = useState<'copied' | 'hash' | null>(null)
  const copied = status === 'copied'
  const reduced = usePrefersReducedMotion()
  const headerRef = useRef<HTMLDivElement>(null)
  const ruleLineRef = useRef<SVGLineElement>(null)

  useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(() => setStatus(null), 1600)
    return () => window.clearTimeout(timer)
  }, [status])

  // One short draw per section, triggered when its header scrolls into view.
  // anime.js v4: createDrawable + onScroll autoplay; `repeat: false` is the
  // once-only equivalent. The faint ink base stays visible at all times.
  useEffect(() => {
    if (reduced) return
    const header = headerRef.current
    const line = ruleLineRef.current
    if (!header || !line) return

    let cancelled = false
    let animation: { revert: () => void } | undefined

    const run = async () => {
      const { animate, createDrawable, onScroll } = await import('animejs')
      if (cancelled || !header.isConnected || !line.isConnected) return

      const [drawable] = createDrawable(line, 0, 0)
      const observer = onScroll({ target: header, repeat: false })
      animation = animate(drawable, {
        draw: ['0 0', '0 1'],
        duration: 900,
        ease: 'inOutQuad',
        autoplay: observer,
      })
    }
    run()

    return () => {
      cancelled = true
      // revert() also detaches the linked scroll observer, so no rAF/scroll
      // work survives the unmount.
      animation?.revert()
    }
  }, [reduced])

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
      data-annotate={feature}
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
          <div ref={headerRef} className="section-shell__header relative">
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
                  className={`ui-chip grid h-[var(--space-12)] w-[var(--space-12)] shrink-0 place-items-center bg-[#fbf9f2] font-mono text-[11px] transition-transform hover:-translate-y-0.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${
                    copied
                      ? 'bg-[#e2462f] text-[#111]'
                      : 'bg-[#fbf9f2] text-[#111] hover:bg-[#e2462f]'
                  }`}
                >
                  <span aria-hidden>{copied ? '✓' : '#'}</span>
                </button>
                <span className="ui-chip inline-flex items-center gap-[var(--space-2)] border-2 bg-[#e2462f] font-mono text-[8px] uppercase tracking-[0.14em] text-[#111]">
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

            {/*
              Ink rule: a faint full-width line is always drawn (no layout
              shift, no blank rule), while a #111 line draws left-to-right
              once when the header enters the viewport. Reduced motion leaves
              the animated line fully drawn from the first paint.
            */}
            <div
              aria-hidden
              className="section-shell__rule relative overflow-hidden"
              style={{ backgroundColor: 'rgba(17, 17, 17, 0.16)' }}
            >
              <svg
                aria-hidden
                className="absolute inset-0 h-full w-full"
                width="100%"
                height="2"
                preserveAspectRatio="none"
              >
                <line
                  ref={ruleLineRef}
                  x1="0"
                  y1="1"
                  x2="100%"
                  y2="1"
                  stroke="#111"
                  strokeWidth="2"
                  strokeDasharray={reduced ? undefined : '0 2000'}
                />
              </svg>
            </div>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  )
}
