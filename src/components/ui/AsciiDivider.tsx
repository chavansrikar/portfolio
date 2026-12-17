/**
 * AsciiDivider — static numbered boundary between sections.
 *
 * Conveys: a clear pause and a sense of place ("[ 01 / ABOUT ]") without
 * marquee noise. The chip pops once when scrolled into view.
 */

import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  index: string
  label: string
}

/**
 * A quiet, static rule between sections. One 2px ink line with a single
 * centred label chip on cream grid paper — no marquee, no loop, no glyph
 * clutter around the required `[ index / LABEL ]` text.
 */
export function AsciiDivider({ index, label }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const chipRef = useRef<HTMLSpanElement>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const root = rootRef.current
    const chip = chipRef.current
    if (!root || !chip) return

    let cancelled = false
    let animation: { revert: () => void } | null = null
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        void import('animejs')
          .then(({ animate }) => {
            if (cancelled || !chipRef.current) return
            animation = animate(chipRef.current, {
              scale: [0.9, 1.03, 1],
              opacity: [0.4, 1],
              duration: 480,
              ease: 'outElastic(1, .6)',
            })
          })
          .catch(() => {})
      },
      { threshold: 0.4 }
    )
    observer.observe(root)
    return () => {
      cancelled = true
      observer.disconnect()
      animation?.revert()
    }
  }, [reduced])

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-annotate={`divider-${index}`}
      data-testid="section-divider"
      className="relative z-10 border-t-2 border-[#111] bg-[#f1eee3] px-[var(--space-4)] py-[var(--space-2)] sm:px-[var(--space-6)] sm:py-[var(--space-3)]"
    >
      <div className="flex justify-center">
        <span
          ref={chipRef}
          className="ui-chip whitespace-nowrap border-2 bg-[#e2462f] font-mono text-[9px] uppercase tracking-[0.1em] text-[#111] sm:text-[10px]"
        >
          [ {index} / {label} ]
        </span>
      </div>
    </div>
  )
}
