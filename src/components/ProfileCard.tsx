/**
 * ProfileCard — passport portrait with a cursor-reactive particle-galaxy hover.
 *
 * Conveys: a real person behind the work. The portrait is the whole card;
 * no overlay copy or social chips compete with the face, and hovering turns
 * the photo into a swirling cloud of stardust around a newborn star.
 */

import { useEffect, useRef, useState } from 'react'
import type { Target } from 'animejs'
import { motion } from 'framer-motion'
import { profile } from '@/data/site'
import { asset } from '@/lib/assets'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { NovaPortrait } from './NovaPortrait'

/** Quiet four-side frame: cornered rules on the horizontal edges, plain runs on the vertical ones. */
const WRAP_OPACITY = 0.25
const TOP_RULE = `┌${'─'.repeat(34)}┐`
const BOTTOM_RULE = `└${'─'.repeat(34)}┘`
const SIDE_RUN = Array.from({ length: 28 }, () => '│').join('\n')

/**
 * The profile card: a live photo with a particle galaxy around the cursor on hover.
 */
export function ProfileCard() {
  const ref = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width - 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5
      setTilt({ x: py * -8, y: px * 8 })
    }
    const onLeave = () => setTilt({ x: 0, y: 0 })

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // The four ASCII strips slide in from outside once, when the card scrolls
  // into view. anime.js is loaded on demand; no frame loop outlives the wrap.
  useEffect(() => {
    if (reduced) return
    const card = frameRef.current
    if (!card) return
    const strips = Array.from(card.querySelectorAll<HTMLElement>('[data-wrap-strip]'))
    if (!strips.length) return

    let cancelled = false
    let observer: IntersectionObserver | undefined
    let animation: { revert: () => void } | undefined

    const run = async () => {
      const { animate, stagger } = await import('animejs')
      if (cancelled || !card.isConnected) return

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          observer?.disconnect()
          observer = undefined
          animation = animate(strips, {
            translateX: (el?: Target) => ({
              from: Number((el as HTMLElement | undefined)?.dataset.wrapX ?? 0),
              to: 0,
            }),
            translateY: (el?: Target) => ({
              from: Number((el as HTMLElement | undefined)?.dataset.wrapY ?? 0),
              to: 0,
            }),
            opacity: [0, WRAP_OPACITY],
            duration: 780,
            ease: 'outElastic(1, .6)',
            delay: stagger(80),
          })
        },
        { threshold: 0.2 }
      )
      observer.observe(card)
    }
    void run().catch(() => {
      /* animation is decorative — ignore load failures */
    })

    return () => {
      cancelled = true
      observer?.disconnect()
      animation?.revert()
    }
  }, [reduced])

  return (
    <div
      data-annotate="profile-card"
      className="mx-auto w-full max-w-[18rem] sm:max-w-[19rem] lg:max-w-[21rem]"
    >
      <motion.div
        ref={ref}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        className="perspective"
      >
        <div
          ref={frameRef}
          className="preserve-3d relative overflow-hidden rounded-md border-2 border-[#111] bg-[#fbf9f2] shadow-[4px_4px_0_#111] sm:shadow-[6px_6px_0_#111]"
        >
          {/* Photo with particle-galaxy hover */}
          <NovaPortrait
            src={asset('/profile-full.webp')}
            alt={`${profile.name}, AI-Native Software Engineer`}
            className="aspect-[3/4] w-full"
          />

          {/* Four-side ASCII wrap — decorative only. */}
          <div
            aria-hidden="true"
            data-wrap-strip
            data-wrap-y="-24"
            className={`ascii pointer-events-none absolute inset-x-0 top-0 w-full overflow-hidden text-center text-[11px] leading-none ${reduced ? 'opacity-25' : 'opacity-0'}`}
          >
            {TOP_RULE}
          </div>
          <div
            aria-hidden="true"
            data-wrap-strip
            data-wrap-x="-24"
            className={`ascii pointer-events-none absolute left-0 top-3 text-[11px] leading-[1.1] ${reduced ? 'opacity-25' : 'opacity-0'}`}
          >
            {SIDE_RUN}
          </div>
          <div
            aria-hidden="true"
            data-wrap-strip
            data-wrap-x="24"
            className={`ascii pointer-events-none absolute right-0 top-3 text-[11px] leading-[1.1] ${reduced ? 'opacity-25' : 'opacity-0'}`}
          >
            {SIDE_RUN}
          </div>
          <div
            aria-hidden="true"
            data-wrap-strip
            data-wrap-y="24"
            className={`ascii pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-hidden text-center text-[11px] leading-none ${reduced ? 'opacity-25' : 'opacity-0'}`}
          >
            {BOTTOM_RULE}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
