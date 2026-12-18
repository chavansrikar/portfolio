/**
 * HoverMarquee — a quiet ticker that drifts slowly and accelerates under the
 * pointer, then eases back down.
 *
 * Conveys: the Hover Lab's speed-controlled marquee as a small editorial band
 * above the builds grid. The track is duplicated for a seamless loop, marked
 * decorative because the same build names appear in the cards below, pauses
 * off-screen, and stays completely still under reduced motion.
 */

import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

/** Slow idle drift and the boost applied while hovering, in px/second. */
const IDLE_SPEED = 30
const BOOST_SPEED = 160

type Props = {
  items: readonly string[]
  className?: string
}

export function HoverMarquee({ items, className = '' }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const speed = useRef(IDLE_SPEED)
  const targetSpeed = useRef(IDLE_SPEED)
  const offset = useRef(0)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    if (reduced) {
      offset.current = 0
      speed.current = IDLE_SPEED
      targetSpeed.current = IDLE_SPEED
      track.style.transform = 'translate3d(0px, 0, 0)'
      return
    }

    let raf = 0
    let last = performance.now()
    let half = track.scrollWidth / 2

    const resize = new ResizeObserver(() => {
      half = track.scrollWidth / 2
    })
    resize.observe(track)

    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05)
      last = now
      // Ease toward the hover target so the ticker spins up and settles.
      const ease = 1 - Math.exp(-dt * 5)
      speed.current += (targetSpeed.current - speed.current) * ease
      if (half > 0) {
        offset.current = (offset.current + speed.current * dt) % half
        track.style.transform = `translate3d(${-offset.current.toFixed(2)}px, 0, 0)`
      }
      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    // Only animate while the band is near the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start()
        else stop()
      },
      { rootMargin: '120px' }
    )
    observer.observe(track)
    start()

    return () => {
      stop()
      observer.disconnect()
      resize.disconnect()
    }
  }, [reduced])

  return (
    <div
      data-testid="hover-marquee"
      aria-hidden="true"
      onPointerEnter={(event) => {
        if (!reduced && event.pointerType !== 'touch') targetSpeed.current = BOOST_SPEED
      }}
      onPointerLeave={() => {
        targetSpeed.current = IDLE_SPEED
      }}
      className={`relative w-full select-none overflow-hidden py-2.5 sm:py-3 ${className}`}
    >
      <div
        ref={trackRef}
        data-testid="hover-marquee-track"
        className="flex w-max items-center will-change-transform"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {items.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4"
              >
                <span className="font-display text-base font-bold tracking-tight text-[#111] sm:text-lg">
                  {item}
                </span>
                <span aria-hidden className="font-mono text-[10px] text-[#e2462f] sm:text-xs">
                  ◆
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
