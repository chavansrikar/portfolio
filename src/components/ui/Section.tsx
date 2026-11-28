import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Reveal } from './Reveal'
import { ScrambleText } from './ScrambleText'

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
    <section id={id} className={`relative scroll-mt-24 py-16 sm:py-24 lg:py-32 ${className}`}>
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="relative mb-10 flex flex-col gap-5 sm:mb-16 lg:mb-20">
            {/* ASCII corner brackets around the section header */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {[
                'left-0 top-0 border-l border-t',
                'right-0 top-0 border-r border-t',
                'left-0 bottom-0 border-l border-b',
                'right-0 bottom-0 border-r border-b',
              ].map((c) => (
                <span
                  key={c}
                  className={`absolute h-3 w-3 border-[#74ffb0]/20 ${c}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-4 sm:px-3">
              <span className="ascii text-[10px] leading-none text-[#74ffb0]/50">
                ┌
              </span>
              <span className="ascii font-mono text-xs tracking-[0.3em]">
                <ScrambleText text={`[${index}]`} duration={520} />
              </span>
              <span className="ascii text-[9px] leading-none tracking-[0.1em] text-[#74ffb0]/45">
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
                  className={`ascii grid h-10 w-10 place-items-center rounded-lg border font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74ffb0] ${
                    copied
                      ? 'border-[#74ffb0]/50 bg-[#74ffb0]/10 text-[#74ffb0]'
                      : 'border-white/10 text-mist/60 hover:border-[#74ffb0]/40'
                  }`}
                >
                  <span aria-hidden>{copied ? '✓' : '#'}</span>
                </button>
                <span className="hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-mist/40 sm:flex">
                  <span className="h-1 w-1 animate-blink rounded-full bg-[#74ffb0]" />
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
                className="max-w-4xl text-4xl font-bold leading-[1.05] tracking-tight sm:px-3 sm:text-5xl lg:text-6xl"
                initial={{ y: '0.28em', opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              >
                {title}
              </motion.h2>
            </div>

            {description && (
              <p className="max-w-2xl text-base leading-relaxed text-mist sm:px-3 sm:text-lg">
                {description}
              </p>
            )}

            {/* Animated character rule */}
            <div aria-hidden className="mt-2 flex items-center gap-2 sm:px-3">
              <span className="ascii text-[10px] leading-none text-[#74ffb0]/40">
                ╾
              </span>
              <div className="relative h-px flex-1 overflow-hidden bg-white/[0.07]">
                <div className="ascii-rule-sweep absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#74ffb0]/80 to-transparent" />
              </div>
              <span className="ascii text-[10px] leading-none text-[#74ffb0]/35">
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