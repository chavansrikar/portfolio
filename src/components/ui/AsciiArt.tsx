/**
 * AsciiArt — animated ASCII illustration used by the writing feed.
 *
 * Conveys: each idea has a hand-drawn character sketch. Glyphs scramble on
 * mount and settle into the picture; hover keeps a low shimmer running.
 */

import { useEffect, useRef, useState } from 'react'
import { useInteractive } from '@/hooks/useInteractive'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Props = {
  art: string[]
  className?: string
  fontSize?: number
  /** Re-runs the entrance animation whenever this changes. */
  trigger?: string | number
}

const GLITCH = '!<>-_\\/[]{}—=+*^?#░▒▓█▄▀'

/**
 * Animated ASCII illustration.
 *
 * On mount (and whenever `trigger` changes) the glyphs scramble and
 * re-settle into the target art. Hovering keeps a low-grade shimmer
 * running so the piece never feels static. Reduced-motion users get the
 * settled art immediately — no rAF scramble, shimmer or wave animation.
 */
export function AsciiArt({
  art,
  className = '',
  fontSize = 9,
  trigger = 0,
}: Props) {
  const [display, setDisplay] = useState(art)
  const [hovered, setHovered] = useState(false)
  const raf = useRef(0)
  const touch = useInteractive({ duration: 2400 })
  const reduced = usePrefersReducedMotion()
  const isActive = hovered || touch.active

  useEffect(() => {
    if (reduced) {
      setDisplay(art)
      return
    }

    let frame = 0
    const tick = () => {
      frame++
      // Scramble hard for a moment, then ease back to the real art.
      const intensity =
        frame < 10 ? frame / 10 : frame < 30 ? 1 : Math.max(0, 1 - (frame - 30) / 22)
      if (intensity > 0.02) {
        setDisplay(
          art.map((line) =>
            line
              .split('')
              .map((c) =>
                c !== ' ' && Math.random() < intensity * 0.28
                  ? GLITCH[(Math.random() * GLITCH.length) | 0]
                  : c
              )
              .join('')
          )
        )
        raf.current = requestAnimationFrame(tick)
      } else {
        // Settle on the real art and stop burning frames.
        setDisplay(art)
        raf.current = 0
      }
    }

    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [art, trigger, reduced])

  // Idle shimmer while hovered or tapped.
  useEffect(() => {
    if (!isActive || reduced) return
    let shimmerRaf = 0
    const tick = () => {
      setDisplay(
        art.map((line) =>
          line
            .split('')
            .map((c) =>
              c !== ' ' && Math.random() < 0.022
                ? GLITCH[(Math.random() * GLITCH.length) | 0]
                : c
            )
            .join('')
        )
      )
      shimmerRaf = requestAnimationFrame(tick)
    }
    shimmerRaf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(shimmerRaf)
  }, [isActive, art, reduced])

  return (
    <pre
      {...touch.handlers}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={`ascii whitespace-pre leading-[1.1] text-[#0b0b0b] ${className}`}
      style={{ fontSize: `${fontSize}px` }}
    >
      {display.map((line, i) => (
        <span
          key={i}
          className={`block ${reduced ? '' : 'will-change-transform'}`}
          style={
            reduced
              ? undefined
              : {
                  animation: `ascii-wave ${4.2 + (i % 3) * 0.5}s ease-in-out ${i * 0.1}s infinite`,
                }
          }
        >
          {line}
        </span>
      ))}
    </pre>
  )
}
