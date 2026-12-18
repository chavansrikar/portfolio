/**
 * ProfileCard — passport portrait with a cursor-reactive particle-galaxy hover.
 *
 * Conveys: a real person behind the work. The portrait stays primary; hovering
 * turns it into a swirling cloud of stardust around a newborn star, and moving
 * to an edge or corner shuffles the photo aside to reveal a LinkedIn drawer.
 */

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Target } from 'animejs'
import { motion, useSpring } from 'framer-motion'
import { profile } from '@/data/site'
import { asset } from '@/lib/assets'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { NovaPortrait } from './NovaPortrait'
import { LinkedinIcon } from './ui/icons'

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
  // Motion values keep the tilt on Framer's animation frame without a React
  // re-render for every pointer event, and touch scrolling never triggers it.
  const tiltX = useSpring(0, { stiffness: 180, damping: 20 })
  const tiltY = useSpring(0, { stiffness: 180, damping: 20 })

  // Edge state is intentionally cheap: only update React when the pointer
  // crosses into/out of the edge band or switches sides, not every frame.
  const [edgeActive, setEdgeActive] = useState(false)
  const [edgeSide, setEdgeSide] = useState<'left' | 'right'>('right')
  const edgeRef = useRef({ active: false, side: 'right' as 'left' | 'right' })

  const syncEdge = (active: boolean, side: 'left' | 'right') => {
    const current = edgeRef.current
    if (current.active === active && current.side === side) return
    edgeRef.current = { active, side }
    setEdgeActive(active)
    setEdgeSide(side)
  }

  const handleEdgePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    // A 24% side band and an 18% top/bottom band make corners part of the
    // trigger, so the card reacts to edges and vertices rather than its face.
    const nearEdge = x < 0.24 || x > 0.76 || y < 0.18 || y > 0.82
    const target = event.target as Element | null
    // Keep the drawer open while the pointer is over the LinkedIn link. On a
    // phone-width card the open drawer spans the whole frame, so reaching a
    // side edge should still flip the drawer to that side.
    if (target?.closest('[data-profile-linkedin]')) {
      const side = x < 0.24 ? 'left' : x > 0.76 ? 'right' : edgeRef.current.side
      syncEdge(true, side)
      return
    }
    // Leaving the edge band keeps the drawer parked on the side it last
    // opened from instead of snapping back across the portrait.
    syncEdge(nearEdge, nearEdge ? (x < 0.5 ? 'left' : 'right') : edgeRef.current.side)
  }

  const handleEdgeLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    syncEdge(false, edgeRef.current.side)
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) {
      tiltX.set(0)
      tiltY.set(0)
      return
    }

    let frame = 0
    let nextX = 0
    let nextY = 0
    const flush = () => {
      frame = 0
      tiltX.set(nextX)
      tiltY.set(nextY)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const rect = el.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width - 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5
      nextX = py * -8
      nextY = px * 8
      if (!frame) frame = requestAnimationFrame(flush)
    }
    const onLeave = () => {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
      tiltX.set(0)
      tiltY.set(0)
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [reduced, tiltX, tiltY])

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
      className="profile-card-shell mx-auto w-full max-w-[18rem] sm:max-w-[19rem] lg:max-w-[21rem]"
    >
      <motion.div
        ref={ref}
        style={{ rotateX: tiltX, rotateY: tiltY }}
        className="perspective"
      >
        <div
          ref={frameRef}
          data-testid="profile-edge-frame"
          data-edge={edgeActive ? 'true' : 'false'}
          data-side={edgeSide}
          onPointerEnter={handleEdgePointer}
          onPointerMove={handleEdgePointer}
          onPointerLeave={handleEdgeLeave}
          className="profile-card-frame preserve-3d relative overflow-hidden rounded-md border-2 border-[#111] bg-[#fbf9f2] shadow-[4px_4px_0_#111] sm:shadow-[6px_6px_0_#111]"
        >
          {/* Photo with particle-galaxy hover; the wrapper shuffles it away
              from whichever edge/corner is being explored. */}
          <div data-testid="profile-shuffle" className="profile-shuffle">
            <NovaPortrait
              src={asset('/profile-full.webp')}
              alt={`${profile.name}, AI-Native Software Engineer`}
              className="aspect-[3/4] w-full"
            />
          </div>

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

          {/* A 44px LinkedIn tab always peeks from one edge; edge/corner hover
              or keyboard focus slides the profile drawer open. The body is
              decorative because the link's label already names the profile. */}
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Open ${profile.name}'s LinkedIn profile in a new tab`}
            title="Open LinkedIn profile"
            data-testid="profile-linkedin"
            data-profile-linkedin
            className="profile-linkedin"
          >
            <span aria-hidden="true" className="profile-linkedin__tab">
              <LinkedinIcon className="h-4 w-4" />
            </span>
            <span aria-hidden="true" className="profile-linkedin__body">
              <span className="profile-linkedin__eyebrow">Let&apos;s connect</span>
              <span className="profile-linkedin__title">LinkedIn</span>
              <span className="profile-linkedin__handle">@{profile.handle}</span>
              <span className="profile-linkedin__action">View profile ↗</span>
            </span>
          </a>
        </div>
      </motion.div>
    </div>
  )
}
