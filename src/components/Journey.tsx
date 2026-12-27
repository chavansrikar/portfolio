/**
 * Journey — timeline of education, work, certifications and achievements.
 *
 * Conveys: a coherent path, not a list of badges. Filters isolate one
 * thread, and notes default open but can collapse on small screens.
 */

import { useMemo, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { achievements, timeline } from '@/data/site'
import type { TimelineEntry } from '@/data/site'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { ShowMore } from './ui/ShowMore'
import {
  ArrowUpRightIcon,
  AwardIcon,
  BriefcaseIcon,
  GraduationIcon,
  SparklesIcon,
} from './ui/icons'

const TYPE_META: Record<
  TimelineEntry['type'],
  { icon: typeof BriefcaseIcon; color: string; label: string }
> = {
  work: { icon: BriefcaseIcon, color: 'text-[#111]', label: 'Experience' },
  education: { icon: GraduationIcon, color: 'text-[#111]', label: 'Education' },
  certification: { icon: AwardIcon, color: 'text-[#111]', label: 'Certification' },
  achievement: { icon: SparklesIcon, color: 'text-[#111]', label: 'Achievement' },
}

type Filter = 'all' | TimelineEntry['type']

/** Phones start with a short list; the rest opens on demand. */
const INITIAL_VISIBLE = 4

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'education', label: 'Education' },
  { value: 'achievement', label: 'Achievements' },
  { value: 'certification', label: 'Certifications' },
  { value: 'work', label: 'Experience' },
]

export function Journey() {
  const reduced = usePrefersReducedMotion()
  const isWide = useMediaQuery('(min-width: 1024px)')
  // Notes are visible on every viewport by default; the toggle hides them.
  const [hiddenNotes, setHiddenNotes] = useState<Record<number, boolean>>({})
  const [filter, setFilter] = useState<Filter>('all')
  const [showAll, setShowAll] = useState(false)

  const shown = useMemo(
    () =>
      timeline
        .map((entry, i) => ({ entry, i }))
        .filter(({ entry }) => filter === 'all' || entry.type === filter),
    [filter]
  )
  const visible = isWide || showAll ? shown : shown.slice(0, INITIAL_VISIBLE)
  const remaining = shown.length - visible.length

  return (
    <MotionConfig reducedMotion="user">
      <Section
        id="journey"
      feature="journey"
        index="09"
        eyebrow="Journey"
        title={
          <>
            Education, certifications and{' '}
            <span className="accent-underline">the work in between</span>.
          </>
        }
        description="A diploma in AI & Machine Learning, an engineering degree alongside it, and a habit of shipping on the side."
      >
        <Reveal>
          <div
            className="mb-6 flex flex-wrap items-center gap-2 sm:mb-8"
            role="group"
            aria-label="Filter journey entries"
          >
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => {
                  setFilter(f.value)
                  setShowAll(false)
                }}
                aria-pressed={filter === f.value}
                className={`inline-flex min-h-11 shrink-0 items-center border-2 border-[#111] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.08em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:px-4 sm:text-[10px] sm:tracking-[0.14em] ${
                  filter === f.value
                    ? 'bg-[#e2462f] text-[#111] shadow-[3px_3px_0_#111]'
                    : 'bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]'
                }`}
              >
                {f.label}
              </button>
            ))}
            <span
              aria-live="polite"
              aria-atomic="true"
              className="ml-auto shrink-0 whitespace-nowrap border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#111]"
            >
              <span className="sm:hidden">
                {String(shown.length).padStart(2, '0')}/{String(timeline.length).padStart(2, '0')}
              </span>
              <span className="hidden sm:inline">
                {String(shown.length).padStart(2, '0')} / {String(timeline.length).padStart(2, '0')} entries
              </span>
            </span>
          </div>
        </Reveal>

        <div className="relative">
          {/* Center line (desktop) */}
          <motion.div
            className="absolute left-[19px] top-0 hidden w-[2px] bg-gradient-to-b from-[#111] via-[#111]/60 to-transparent md:block"
            style={reduced ? { height: '100%' } : undefined}
            initial={reduced ? false : { height: 0 }}
            whileInView={{ height: '100%' }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: reduced ? 0 : 1.8, ease: [0.22, 1, 0.36, 1] }}
          />

          <div className="space-y-4">
            {visible.map(({ entry, i }) => {
              const meta = TYPE_META[entry.type]
              const Icon = meta.icon
              const notesOpen = !hiddenNotes[i]

              return (
                <motion.div
                  key={`${filter}-${entry.title}-${entry.period}`}
                  initial={reduced ? false : { opacity: 0, y: 26 }}
                  whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ delay: reduced ? 0 : Math.min(i * 0.06, 0.4), duration: reduced ? 0 : 0.6 }}
                  className="group relative md:pl-14"
                  data-testid="timeline-card"
                >
                  {/* Timeline node (desktop) */}
                  <div className="absolute left-0 top-6 z-10 hidden md:block">
                    <div className="relative grid h-[38px] w-[38px] place-items-center border-2 border-[#111] bg-[#fbf9f2] shadow-[3px_3px_0_#111] transition-transform duration-500 group-hover:-translate-y-0.5">
                      <Icon className={`h-4 w-4 ${meta.color}`} />
                      <span className="absolute -inset-1 animate-pulse-ring border-2 border-[#111]/30" />
                    </div>
                  </div>

                  <div className="group/card relative border-2 border-[#111] bg-[#fbf9f2] shadow-[5px_5px_0_#111] transition-transform hover:-translate-y-0.5">
                    <div className="flex flex-col gap-3 p-5 sm:p-6 md:p-7">
                      {/* 1. marker + category / period row */}
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] transition-transform duration-500 group-hover:-translate-y-0.5 group-hover/card:scale-105 md:hidden">
                          <Icon className={`h-4 w-4 ${meta.color}`} />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                          <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                            {meta.label}
                          </span>
                          <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                            {entry.period}
                          </span>
                        </div>
                        {entry.current && (
                          <span className="inline-flex shrink-0 items-center gap-1.5 border-2 border-[#111] bg-[#e2462f] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-[#111]">
                            <span className="h-1 w-1 rounded-full bg-[#111] glow-dot" />
                            current
                          </span>
                        )}
                      </div>

                      {/* 2. title */}
                      <h3 className="font-display text-lg font-bold tracking-tight text-[#111] sm:text-xl">
                        {entry.title}
                      </h3>

                      {/* 3. tagline: organisation / location */}
                      <p className="text-[13px] font-medium text-[#111]">
                        <span
                          aria-hidden
                          className="mr-1.5 inline-block h-1 w-1 rounded-full bg-[#111] align-middle"
                        />
                        {entry.org}
                        <span className="ml-2 font-mono text-[11px] font-normal text-[#444]">
                          · {entry.location}
                        </span>
                      </p>

                      {/* 4. full text: notes (open by default) */}
                      <ul
                        id={`journey-notes-${i}`}
                        className={`space-y-2 ${notesOpen ? 'block' : 'hidden'}`}
                      >
                        {entry.points.map((p, pi) => (
                          <motion.li
                            key={p}
                            initial={reduced ? false : { opacity: 0, x: -8 }}
                            whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: reduced ? 0 : 0.1 + pi * 0.07, duration: reduced ? 0 : 0.45 }}
                            className="flex gap-2.5 text-[13px] leading-relaxed text-[#222]"
                          >
                            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#111]" />
                            {p}
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    {/* 6. actions */}
                    <div className="flex items-center justify-end gap-3 border-t-2 border-[#111] px-5 py-3 sm:px-6">
                      <button
                        type="button"
                        onClick={() => setHiddenNotes((prev) => ({ ...prev, [i]: !prev[i] }))}
                        aria-expanded={notesOpen}
                        aria-controls={`journey-notes-${i}`}
                        className="inline-flex min-h-11 items-center gap-1.5 border-2 border-[#111] bg-[#fbf9f2] px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
                      >
                        <span aria-hidden className="ascii text-[10px] leading-none">
                          {notesOpen ? '−' : '+'}
                        </span>
                        {notesOpen
                          ? 'Hide notes'
                          : `Show ${entry.points.length} ${entry.points.length === 1 ? 'note' : 'notes'}`}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {remaining > 0 && (
          <ShowMore remaining={remaining} label="entries" onClick={() => setShowAll(true)} />
        )}

        {/* Achievement badges */}
        <Reveal delay={0.1}>
          <div className="mt-10 sm:mt-14">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 border-2 border-[#111] bg-[#e2462f]" />
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-[#111]">
                Badges &amp; recognition
              </span>
              <span className="h-[2px] flex-1 bg-[#111]" />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
              {achievements.map((a, i) => {
                const badgeProps = {
                  initial: reduced ? false : { opacity: 0, y: 20, rotateX: -12 },
                  whileInView: reduced ? undefined : { opacity: 1, y: 0, rotateX: 0 },
                  viewport: { once: true, margin: '-40px' },
                  transition: {
                    delay: reduced ? 0 : i * 0.07,
                    duration: reduced ? 0 : 0.55,
                    ease: [0.22, 1, 0.36, 1] as const,
                  },
                  whileHover: reduced ? undefined : { scale: 1.03, y: -4 },
                  className:
                    'group flex h-full flex-col gap-3 border-2 border-[#111] bg-[#fbf9f2] p-3 shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:p-4',
                }
                const content = (
                  <>
                    {/* 1. marker + meta row */}
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] text-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 sm:h-10 sm:w-10 sm:text-xl">
                        {a.emoji}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                        <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                          badge
                        </span>
                      </div>
                      {a.href && (
                        <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-[#111]/60" />
                      )}
                    </div>

                    {/* 2. title */}
                    <div className="break-words font-display text-[12px] font-semibold uppercase leading-snug tracking-tight text-[#111] sm:text-[13.5px]">
                      {a.title}
                    </div>

                    {/* 3. tagline / short description */}
                    <div className="mt-auto break-words font-mono text-[10px] leading-snug text-[#444] sm:text-[11px]">
                      {a.detail}
                    </div>
                  </>
                )
                return a.href ? (
                  <motion.a
                    key={a.title}
                    {...badgeProps}
                    href={a.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor="OPEN"
                  >
                    {content}
                  </motion.a>
                ) : (
                  <motion.div key={a.title} {...badgeProps}>{content}</motion.div>
                )
              })}
            </div>
          </div>
        </Reveal>
      </Section>
    </MotionConfig>
  )
}
