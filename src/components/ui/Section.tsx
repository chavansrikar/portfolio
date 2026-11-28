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

/** Consistent section shell: ASCII frame, index, eyebrow, heading, description. */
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
    <section id={id} className={`section-shell relative scroll-mt-24 ${className}`}>
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="section-shell__header relative flex flex-col gap-4 sm:gap-5">
            {/* ASCII corner brackets around the section header (desktop only) */}
            <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
              {[
                'left-0 top-0 border-l border-t',
                'right-0 top-0 border-r border-t',
                'left-0 bottom-0 border-l border-b',
                'right-0 bottom-0 border-r border-b',
              ].map((c) => (
                <span
                  key={c}
                  className={`absolute h-3 w-3 border-[#0b7a3e]/20 opacity-50 ${c}`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-nowrap sm:gap-x-4 sm:px-3">
              <span className="ascii text-[10px] leading-none text-[#0b7a3e]/40 opacity-50">
                ┌
              </span>
              <span className="ascii font-mono text-xs tracking-[0.3em]">
                <ScrambleText text={`[${index}]`} duration={520} />
              </span>
              <span className="ascii text-[9px] leading-none tracking-[0.1em] text-[#0b7a3e]/30 opacity-40">
                ▓▒░
              </span>
              <span className="ascii font-mono text-xs uppercase tracking-[0.3em]">
                <ScrambleText text={eyebrow} duration={620} />
              </span>
              <div className="ml-auto flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={copyLink}
                  aria-label={`Copy link to ${eyebrow} section`}
                  title={`Copy link to ${eyebrow}`}
                  className={`ascii grid h-10 w-10 place-items-center rounded-lg border font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7a3e] ${
                    copied
                      ? 'border-[#0b7a3e]/50 bg-[#0b7a3e]/[0.08] text-[#0b7a3e]'
                      : 'border-black/10 bg-white text-mist hover:border-[#0b7a3e]/45 hover:text-[#0b7a3e]'
                  }`}
                >
                  <span aria-hidden>{copied ? '✓' : '#'}</span>
                </button>
                <span className="hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-mist/60 sm:flex">
                  <span className="h-1 w-1 animate-blink rounded-full bg-[#0b7a3e]" />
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
              <p className="section-shell__body max-w-2xl text-mist sm:px-3">
                {description}
              </p>
            )}

            {/* Animated character rule (desktop only) */}
            <div aria-hidden className="mt-2 hidden items-center gap-2 sm:flex sm:px-3">
              <span className="ascii text-[10px] leading-none text-[#0b7a3e]/40 opacity-40">
                ╾
              </span>
              <div className="relative h-px flex-1 overflow-hidden bg-black/10">
                <div className="ascii-rule-sweep absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#0b7a3e]/20 to-transparent" />
              </div>
              <span className="ascii text-[10px] leading-none text-[#0b7a3e]/40 opacity-40">
                ╼
              </span>
            </div>
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  )
}