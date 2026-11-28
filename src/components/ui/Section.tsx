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

/** Consistent section shell: cream grid paper, ink brackets, index, eyebrow, heading. */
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

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="section-shell__header relative flex flex-col gap-4 sm:gap-5">
            {/* Hard black corner brackets with a single yellow mark (desktop only). */}
            <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
              {[
                'left-0 top-0 border-l-2 border-t-2',
                'right-0 top-0 border-r-2 border-t-2',
                'left-0 bottom-0 border-l-2 border-b-2',
                'right-0 bottom-0 border-r-2 border-b-2',
              ].map((c) => (
                <span key={c} className={`absolute h-3 w-3 border-[#111] ${c}`} />
              ))}
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 border-2 border-[#111] bg-[#ffd400]" />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-nowrap sm:gap-x-4 sm:px-3">
              <span className="inline-flex items-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] shadow-[2px_2px_0_#111] sm:text-[10px]">
                <span
                  aria-hidden
                  className="grid h-4 w-4 shrink-0 place-items-center bg-[#111] font-mono text-[8px] leading-none text-[#ffd400]"
                >
                  ✳
                </span>
                <span aria-hidden className="ascii text-[10px] leading-none">┌</span>
                <ScrambleText text={`[${index}]`} duration={520} />
                <span aria-hidden className="ascii text-[9px] leading-none">▓▒░</span>
                <ScrambleText text={eyebrow} duration={620} />
              </span>

              <div className="ml-auto flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={copyLink}
                  aria-label={`Copy link to ${eyebrow} section`}
                  title={`Copy link to ${eyebrow}`}
                  className={`grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] font-mono text-[11px] font-bold shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400] ${
                    copied
                      ? 'bg-[#ffd400] text-[#111]'
                      : 'bg-[#fbf9f2] text-[#111] hover:bg-[#ffd400]'
                  }`}
                >
                  <span aria-hidden>{copied ? '✓' : '#'}</span>
                </button>
                <span className="hidden items-center gap-1.5 border-2 border-[#111] bg-[#ffd400] px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[2px_2px_0_#111] sm:inline-flex">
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

            {/* Masked heading reveal */}
            <div className="overflow-hidden">
              <motion.h2
                className="section-shell__heading max-w-4xl font-bold tracking-tight sm:px-3"
                initial={reduced ? false : { y: '0.28em', opacity: 0 }}
                whileInView={reduced ? undefined : { y: 0, opacity: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              >
                {title}
              </motion.h2>
            </div>

            {description && (
              <p className="max-w-2xl text-[15px] leading-relaxed text-[#222] sm:px-3 sm:text-[17px]">
                {description}
              </p>
            )}

            {/* Static ink rule — no sweep, no marquee. */}
            <div aria-hidden className="mt-2 hidden items-center gap-2 sm:flex sm:px-3">
              <span className="ascii text-[10px] leading-none">╾</span>
              <div className="relative h-[2px] flex-1 bg-[#111]" />
              <span className="ascii text-[10px] leading-none">╼</span>
            </div>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  )
}
