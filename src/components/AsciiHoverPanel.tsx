import { useEffect, useRef, useState } from 'react'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  art: string
  className?: string
  /** Label shown in the corner readout. */
  label?: string
}

const GLOW_ON =
  '0 0 0 1px rgba(11,11,11,0.22), 0 0 40px -18px rgba(255,212,0,0.3)'
const GLOW_OFF =
  '0 0 0 1px rgba(11,11,11,0.06), 0 0 0px -14px rgba(0,0,0,0)'

/**
 * A framed ASCII art panel that reacts to hover:
 *  - the glyphs get a glitch scramble
 *  - a scanline sweeps the panel
 *  - a frame readout appears
 *
 * The scramble is driven by anime.js on the panel's own opacity/blur while
 * the character swap is handled by a lightweight rAF ticker.
 */
export function AsciiHoverPanel({ art, className = '', label }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [display, setDisplay] = useState(art)
  const raf = useRef(0)
  const touch = useInteractive({ duration: 2600 })
  const hovered = touch.active
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (!hovered || reduced) {
      setDisplay(art)
      return
    }

    const glitchChars = '!<>-_\\/[]{}—=+*^?#░▒▓█▄▀'
    const lines = art.split('\n')
    let frame = 0

    const tick = () => {
      frame++
      // Ramp the scramble up then settle back into the original art.
      // Throttled to every fourth frame so the shimmer stays unobtrusive.
      const intensity = frame < 18 ? 1 - frame / 18 : 0.12
      if (frame % 4 === 0 && intensity > 0.02 && Math.random() > 0.55) {
        setDisplay(
          lines
            .map((line) =>
              line
                .split('')
                .map((c) =>
                  c !== ' ' && Math.random() < intensity * 0.22
                    ? glitchChars[(Math.random() * glitchChars.length) | 0]
                    : c
                )
                .join('')
            )
            .join('\n')
        )
      }
      raf.current = requestAnimationFrame(tick)
    }

    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [hovered, art, reduced])

  // anime.js handles the glow + panel transitions
  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reduced) {
      el.style.boxShadow = hovered ? GLOW_ON : GLOW_OFF
      return
    }

    let cancelled = false
    const run = async () => {
      const { animate } = await import('animejs')
      if (cancelled) return
      animate(el, {
        boxShadow: hovered ? GLOW_ON : GLOW_OFF,
        duration: 700,
        ease: 'outExpo',
      })
    }
    run()
    return () => {
      cancelled = true
    }
  }, [hovered, reduced])

  return (
    <div
      ref={ref}
      {...touch.handlers}
      data-cursor="none"
      className={`group relative overflow-hidden rounded-2xl border border-black/25 bg-[#f6f3e7]/90 shadow-[2px_2px_0_0_rgba(11,11,11,0.18)] ${className}`}
    >
      {/* Corner frame */}
      <div className="pointer-events-none absolute inset-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        {[
          'left-0 top-0 border-l border-t',
          'right-0 top-0 border-r border-t',
          'left-0 bottom-0 border-l border-b',
          'right-0 bottom-0 border-r border-b',
        ].map((c) => (
          <span key={c} className={`absolute h-4 w-4 border-black/60 ${c}`} />
        ))}
      </div>

      {/* Scanline */}
      <div
        className="pointer-events-none absolute inset-x-0 h-20 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            'linear-gradient(180deg, transparent, rgba(255,212,0,0.14), transparent)',
          animation: 'scan 3.4s linear infinite',
        }}
      />

      <pre
        className="ascii relative overflow-x-auto px-5 py-6 text-[8px] leading-[1.15] text-[#0b0b0b] opacity-[0.85] transition-all duration-500 group-hover:text-[#0b0b0b] sm:text-[10px]"
        style={{
          textShadow: hovered ? '0 0 8px rgba(255,212,0,0.35)' : 'none',
        }}
      >
        {display}
      </pre>

      {label && (
        <div className="absolute bottom-3 right-4 font-mono text-[9px] uppercase tracking-[0.2em] text-[#0b0b0b]/55 transition-colors duration-500 group-hover:text-[#0b0b0b]">
          {label}
        </div>
      )}
    </div>
  )
}
