/**
 * ProfileCard — passport portrait and identity readout.
 *
 * Conveys: a real person behind the work. The portrait stays a photo, with
 * a monochrome ASCII spotlight that follows the cursor around only the patch
 * it is over; the status line, name plate and social chips beneath it keep
 * the card grounded and useful.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Target } from 'animejs'
import { motion } from 'framer-motion'
import { profile } from '@/data/site'
import { asset } from '@/lib/assets'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { AsciiPortrait } from './AsciiPortrait'
import { GithubIcon, LinkedinIcon } from './ui/icons'

/** Quiet four-side frame: cornered rules on the horizontal edges, plain runs on the vertical ones. */
const WRAP_OPACITY = 0.25
const TOP_RULE = `┌${'─'.repeat(34)}┐`
const BOTTOM_RULE = `└${'─'.repeat(34)}┘`
const SIDE_RUN = Array.from({ length: 28 }, () => '│').join('\n')

/**
 * The profile card: a passport photo with a cursor-local monochrome ASCII
 * lens, plus a quiet status readout beneath it.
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
        { threshold: 0.2 },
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
      className="mx-auto w-full max-w-[19rem] sm:max-w-[21rem] lg:max-w-[24rem]"
    >
      <motion.div
        ref={ref}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        className="perspective flex flex-col gap-4"
      >
        <div
          ref={frameRef}
          className="preserve-3d relative overflow-hidden rounded-md border-2 border-[#111] bg-[#fbf9f2] shadow-[6px_6px_0_#111]"
        >
          {/* Photo with cursor-local monochrome ASCII spotlight */}
          <AsciiPortrait
            src={asset('/profile-full.webp')}
            alt={`${profile.name}, AI-Native Software Engineer`}
            className="aspect-[3/4] w-full"
            cols={48}
          />

          {/* Gradient scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#fbf9f2] via-[#fbf9f2]/10 to-transparent" />

          {/* Four-side ASCII wrap — decorative only; the name plate paints above it. */}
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

          {/* Name plate — status, name and role share one quiet stack. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <div
              className="mb-2.5 flex items-center gap-2"
              style={{ '--ascii-ink-rgb': '226 70 47' } as CSSProperties}
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full border border-[#111] bg-[#e2462f]/70" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-[#111] bg-[#e2462f]" />
              </span>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111]">
                online · bhongir, in
              </span>
            </div>
            <h2 className="font-display text-lg font-bold leading-tight tracking-tight text-[#111]">
              {profile.name}
            </h2>
            <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111]">
              <span className="inline-block bg-[#e2462f] px-1.5 py-0.5 shadow-[2px_2px_0_#111]">
                {profile.role}
              </span>
            </p>
          </div>
        </div>

        {/* Social row — in flow under the plate, no floating overlap. */}
        <div className="flex items-center gap-3">
          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] transition-all duration-300 hover:-translate-y-1 hover:bg-[#e2462f]"
          >
            <GithubIcon className="h-4 w-4" />
          </a>
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="LinkedIn"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] transition-all duration-300 hover:-translate-y-1 hover:bg-[#e2462f]"
          >
            <LinkedinIcon className="h-4 w-4" />
          </a>
        </div>
      </motion.div>
    </div>
  )
}
