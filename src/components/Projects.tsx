/**
 * Projects — selected work archive with filters and detail dialogs.
 *
 * Conveys: depth behind the recent-builds list. Each project shows the
 * problem, stack and outcome, filterable by category, with a modal for
 * the full story. Card titles lift letter by letter on hover/focus.
 */

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { projects } from '@/data/site'
import type { Project } from '@/data/site'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { TiltCard } from './ui/TiltCard'
import { ShowMore } from './ui/ShowMore'
import { SplitLetters } from './ui/SplitLetters'
import { ArrowUpRightIcon, ExternalLinkIcon, GithubIcon } from './ui/icons'

const FILTERS = [
  'All',
  'AI / ML',
  'Computer Vision',
  'Full-Stack',
  'Hardware / Audio',
  'Blockchain',
  'DevTools',
] as const
const INITIAL_VISIBLE = 6

export function Projects() {
  const [filter, setFilter] = useState<string>('All')
  const [open, setOpen] = useState<Project | null>(null)
  const [showAll, setShowAll] = useState(false)
  const isWide = useMediaQuery('(min-width: 1280px)')

  const filtered =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter)
  const visible = isWide || showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE)
  const remaining = filtered.length - visible.length

  return (
    <Section
      id="work"
      feature="work"
      index="08"
      eyebrow="Selected work"
      title={
        <>
          Things I&apos;ve <span className="accent-underline">built and shipped</span>.
        </>
      }
      description="Seventeen builds, with the systems that taught me the most up front. Open any card for the problem, architecture and what I learned."
    >
      {/* Filters — equal-height chips that wrap on narrow screens. */}
      <Reveal>
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f)
                setShowAll(false)
              }}
              aria-pressed={filter === f}
              className="relative inline-flex min-h-10 shrink-0 items-center justify-center border-2 border-[#111] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:min-h-11 sm:px-4 sm:text-[10px] sm:tracking-[0.14em]"
            >
              {filter === f && (
                <motion.span
                  layoutId="proj-pill"
                  className="absolute inset-0 border-2 border-[#111] bg-[#e2462f] shadow-[2px_2px_0_#111]"
                  transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                />
              )}
              {filter !== f && (
                <span className="absolute inset-0 border-2 border-[#111] bg-[#fbf9f2] shadow-[2px_2px_0_#111]" />
              )}
              <span className="relative z-10">{f}</span>
            </button>
          ))}
        </div>
      </Reveal>

      {/* Grid */}
      <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((p, i) => (
          <motion.div
            key={p.slug}
            layout
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ delay: Math.min(i, 5) * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProjectCard project={p} onOpen={() => setOpen(p)} />
          </motion.div>
        ))}
      </motion.div>

      {remaining > 0 && (
        <ShowMore
          remaining={remaining}
          label="projects"
          onClick={() => setShowAll(true)}
        />
      )}

      {open && <ProjectModal project={open} onClose={() => setOpen(null)} />}
    </Section>
  )
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <TiltCard max={7} className="h-full" glare={false}>
      <article
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => {
          // Let the nested external links own their own keyboard activation.
          if (e.target !== e.currentTarget) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen()
          }
        }}
        aria-label={`Read case study: ${project.title}`}
        data-project-card={project.slug}
        data-cursor="VIEW"
        className="group relative flex h-full flex-col overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[5px_5px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] active:scale-[0.99]"
      >
        {/* ASCII corner frame, ink glyphs on the cream card. */}
        <div
          aria-hidden
          className="ascii pointer-events-none absolute inset-2.5 z-20 font-mono text-[10px] leading-none opacity-0 transition-opacity duration-300 group-hover:opacity-70 group-focus-visible:opacity-70"
        >
          <span className="absolute left-0 top-0">┌</span>
          <span className="absolute right-0 top-0">┐</span>
          <span className="absolute bottom-0 left-0">└</span>
          <span className="absolute bottom-0 right-0">┘</span>
        </div>

        <div className="relative flex flex-1 flex-col gap-4 p-5 sm:p-6">
          {/* 1. marker + category / year */}
          <div className="flex items-center gap-3">
            <span className="ascii grid h-11 w-11 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] font-mono text-xl leading-none transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
              {project.ascii}
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
              <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                {project.category}
              </span>
              <span className="h-1 w-1 bg-[#111]/50" />
              <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                {project.year}
              </span>
            </div>
            <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-[#111]/60 transition-all duration-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111]" />
          </div>

          {/* 2–3. title → tagline */}
          <div>
            <h3
              aria-label={project.title}
              className="break-words font-display text-base font-bold leading-snug tracking-tight text-[#111] sm:text-lg"
            >
              <SplitLetters text={project.title} />
            </h3>
            <p className="mt-1.5 font-mono text-[11px] font-bold uppercase leading-relaxed tracking-[0.1em] text-[#111]">
              {project.tagline}
            </p>
          </div>

          {/* 4. Full description — never clamped, so mobile never cuts a sentence. */}
          <p className="text-[13px] leading-relaxed text-[#222]">{project.description}</p>

          {/* 5. metrics → tags */}
          {project.metrics && (
            <div className="grid grid-cols-3 gap-2 border-2 border-[#111] bg-[#f1eee3] p-3">
              {project.metrics.map((m) => (
                <div key={m.label} className="text-center">
                  <div className="font-display text-[13px] font-bold text-[#111]">
                    {m.value}
                  </div>
                  <div className="mt-0.5 font-mono text-[8px] uppercase leading-tight tracking-[0.1em] text-[#111]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, 5).map((s) => (
              <span
                key={s}
                className="border-2 border-[#111] bg-[#f1eee3] px-2 py-0.5 font-mono text-[9px] uppercase text-[#111] transition-colors duration-300 group-hover:bg-[#e2462f]"
              >
                {s}
              </span>
            ))}
            {project.stack.length > 5 && (
              <span className="border-2 border-[#111] px-2 py-0.5 font-mono text-[9px] text-[#111]">
                +{project.stack.length - 5}
              </span>
            )}
          </div>
        </div>

        {/* 6. Actions */}
        <div className="relative mt-auto flex items-center justify-between gap-3 border-t-2 border-[#111] px-5 py-3.5 sm:px-6">
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
            Read case study
          </span>
          <div className="flex items-center gap-2">
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer noopener"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Open live demo of ${project.title}`}
                className="grid h-10 w-10 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            )}
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer noopener"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Open GitHub repo for ${project.title}`}
                className="grid h-10 w-10 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <GithubIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </article>
    </TiltCard>
  )
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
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

  // The dialog can stay mounted through an exit animation, so hand focus back
  // as soon as a close is requested, not on unmount.
  const close = () => {
    if (closedRef.current) return
    closedRef.current = true
    onCloseRef.current()
    restoreFocus()
  }

  useEffect(() => {
    closedRef.current = false

    const card = document.querySelector<HTMLElement>(`[data-project-card="${project.slug}"]`)
    const active = document.activeElement as HTMLElement | null
    openerRef.current =
      card ?? (active && active !== document.body && document.contains(active) ? active : null)

    const onKey = (e: KeyboardEvent) => {
      // The command palette renders above this dialog and owns the keys.
      if (closedRef.current || document.querySelector('[data-dialog="command-palette"]')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const dialog = dialogRef.current
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement as HTMLElement | null
      if (!current || !dialog.contains(current)) {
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
  }, [project.slug])

  return (
    <motion.div
      ref={dialogRef}
      className="fixed inset-0 z-[130] flex items-start justify-center overflow-y-auto p-4 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      data-dialog="project"
    >
      <div className="absolute inset-0 bg-[#111]/45 backdrop-blur-sm" />

      <motion.div
        className="relative z-10 my-auto w-full max-w-3xl border-2 border-[#111] bg-[#fbf9f2] shadow-[8px_8px_0_#111]"
        initial={{ opacity: 0, y: reduced ? 0 : 40, scale: reduced ? 1 : 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduced ? 0 : 20, scale: reduced ? 1 : 0.97 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1–3. marker + meta → title → tagline */}
        <div className="sticky top-0 z-20 flex items-start gap-3 border-b-2 border-[#111] bg-[#fbf9f2] p-4 pr-14 sm:gap-4 sm:p-6 sm:pr-6">
          <span className="ascii grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] font-mono text-xl leading-none sm:h-12 sm:w-12 sm:text-2xl">
            {project.ascii}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
              <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                {project.category}
              </span>
              <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                {project.year}
              </span>
            </div>
            <h2
              id="project-modal-title"
              className="mt-2 font-display text-base font-bold leading-snug tracking-tight text-[#111] sm:text-2xl"
            >
              {project.title}
            </h2>
            <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#111]">
              {project.tagline}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close case study"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:right-5 sm:top-5 sm:h-11 sm:w-11"
          >
            ✕
          </button>
        </div>

        {/* 4. full text → 5. metrics/tags → 6. actions */}
        <div className="relative flex flex-col gap-6 p-4 sm:p-6">
          <Block label="The problem" body={project.problem} accent="text-[#111]" />
          <Block label="What I built" body={project.built} accent="text-[#111]" />
          <Block label="Why it matters" body={project.why} accent="text-[#111]" />
          <Block label="What I learned" body={project.learned} accent="text-[#111]" />

          {project.caseStudy && (
            <div className="space-y-4 border-t-2 border-[#111] pt-5">
              <h4 className="inline-flex border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111]">
                Engineering case file
              </h4>
              <p className="text-[13.5px] leading-relaxed text-[#222] sm:text-sm">
                {project.caseStudy.summary}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.caseStudy.blocks.map((block, i) => (
                  <div
                    key={block.label}
                    className="border-2 border-[#111] bg-[#f1eee3] p-3 shadow-[2px_2px_0_#111]"
                  >
                    <p className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                      <span className="border-2 border-[#111] bg-[#fbf9f2] px-1 py-0.5">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {block.label}
                    </p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-[#222]">{block.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {project.metrics && (
            <div className="grid grid-cols-3 gap-2 border-2 border-[#111] bg-[#f1eee3] p-3">
              {project.metrics.map((m) => (
                <div key={m.label} className="text-center">
                  <div className="font-display text-lg font-bold text-[#111]">
                    {m.value}
                  </div>
                  <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#111]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div>
            <h4 className="inline-flex border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111]">
              Stack
            </h4>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <span
                  key={s}
                  className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[10px] uppercase text-[#111]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t-2 border-[#111] pt-4">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#f1eee3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <GithubIcon className="h-4 w-4" />
                View source
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#f1eee3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <ExternalLinkIcon className="h-4 w-4" />
                Live demo
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Block({
  label,
  body,
  accent,
}: {
  label: string
  body: string
  accent: string
}) {
  return (
    <div>
      <h4 className={`mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] ${accent}`}>
        {label}
      </h4>
      <p className="text-[13.5px] leading-relaxed text-[#222] sm:text-sm">{body}</p>
    </div>
  )
}
