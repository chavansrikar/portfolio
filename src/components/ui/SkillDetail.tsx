/**
 * SkillDetail — dialog with honest notes about a tool.
 *
 * Conveys: depth behind a tile. Focus is trapped, Escape closes, and focus
 * returns to the tile that opened it.
 */

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { skillDetails, skills } from '@/data/site'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { CloseIcon } from './icons'

/** A small dialog opened from a skill tile — short notes, no fake stats. */
export function SkillDetail({ name, onClose }: { name: string | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  const closedRef = useRef(false)
  const reduced = usePrefersReducedMotion()

  // The parent passes a fresh callback each render; keep the dialog effect stable.
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  const restoreFocus = () => {
    const opener = openerRef.current
    if (opener && document.contains(opener)) opener.focus?.()
    else document.body.focus?.()
  }

  // AnimatePresence keeps this dialog mounted during its exit animation, so
  // hand focus back as soon as the close is requested, not on unmount.
  const close = () => {
    if (closedRef.current) return
    closedRef.current = true
    onCloseRef.current()
    restoreFocus()
  }

  useEffect(() => {
    if (!name) return
    closedRef.current = false

    const tile = Array.from(
      document.querySelectorAll<HTMLElement>('button[aria-label^="About "]')
    ).find((el) => el.getAttribute('aria-label') === `About ${name}`)
    const active = document.activeElement as HTMLElement | null
    openerRef.current =
      tile ?? (active && active !== document.body && document.contains(active) ? active : null)

    const onKey = (e: KeyboardEvent) => {
      // The command palette renders above this dialog and owns the keys.
      if (closedRef.current || document.querySelector('[data-dialog="command-palette"]')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const panel = panelRef.current
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement as HTMLElement | null
      if (!current || !panel.contains(current)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && current === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    const frame = requestAnimationFrame(() => closeRef.current?.focus())
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
      closedRef.current = true
      restoreFocus()
    }
  }, [name])

  if (!name) return null
  const skill = skills.find((s) => s.name === name)
  const detail =
    skillDetails[name] ?? `${skill?.category ?? 'Toolkit'} — part of the stack I use to ship projects.`
  const duration = reduced ? 0 : 0.25

  return (
    <motion.div
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration }}
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-detail-title"
      data-dialog="skill-detail"
    >
      <div className="absolute inset-0 bg-[#111]/45 backdrop-blur-sm" />
      <motion.div
        ref={panelRef}
        className="relative z-10 w-full max-w-md overflow-hidden border-2 border-[#111] bg-[#fbf9f2] p-6 shadow-[8px_8px_0_#111]"
        initial={{ opacity: 0, y: reduced ? 0 : 24, scale: reduced ? 1 : 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduced ? 0 : 12, scale: reduced ? 1 : 0.98 }}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex border-2 border-[#111] bg-[#e2462f] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
              {skill?.category ?? 'Toolkit'}
            </p>
            <h3 id="skill-detail-title" className="mt-2 font-display text-xl font-bold text-[#111]">
              {name}
            </h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close skill detail"
            className="grid h-11 w-11 shrink-0 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-[14px] leading-relaxed text-[#222]">{detail}</p>

        <div className="mt-6">
          <div className="flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
            <span>familiarity</span>
            <span className="tabular-nums border-2 border-[#111] bg-[#e2462f] px-1.5 py-0.5 shadow-[2px_2px_0_#111]">
              {skill?.level ?? 0}%
            </span>
          </div>
          <div className="mt-2 h-3 border-2 border-[#111] bg-[#f1eee3]">
            <div
              className="h-full border-r-2 border-[#111] bg-[#e2462f]"
              style={{ width: `${skill?.level ?? 0}%` }}
            />
          </div>
        </div>

        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-[#444]">
          &gt; esc to close_
        </p>
      </motion.div>
    </motion.div>
  )
}
