import { useMemo, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { achievements, timeline } from '@/data/site'
import type { TimelineEntry } from '@/data/site'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import {
  AwardIcon,
  BriefcaseIcon,
  GraduationIcon,
  SparklesIcon,
} from './ui/icons'

const TYPE_META: Record<
  TimelineEntry['type'],
  { icon: typeof BriefcaseIcon; color: string; label: string }
> = {
  work: { icon: BriefcaseIcon, color: 'text-[#0b7a3e]/70', label: 'Experience' },
  education: { icon: GraduationIcon, color: 'text-[#0b7a3e]/70', label: 'Education' },
  certification: { icon: AwardIcon, color: 'text-[#0b7a3e]/70', label: 'Certification' },
  achievement: { icon: SparklesIcon, color: 'text-[#0b7a3e]/70', label: 'Achievement' },
}

type Filter = 'all' | TimelineEntry['type']

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'education', label: 'Education' },
  { value: 'achievement', label: 'Achievements' },
  { value: 'certification', label: 'Certifications' },
  { value: 'work', label: 'Experience' },
]

export function Journey() {
  const reduced = usePrefersReducedMotion()
  // Notes are visible on every viewport by default; the toggle hides them.
  const [hiddenNotes, setHiddenNotes] = useState<Record<number, boolean>>({})
  const [filter, setFilter] = useState<Filter>('all')

  const shown = useMemo(
    () =>
      timeline
        .map((entry, i) => ({ entry, i }))
        .filter(({ entry }) => filter === 'all' || entry.type === filter),
    [filter]
  )

  return (
    <MotionConfig reducedMotion="user">
      <Section
        id="journey"
        index="06"
        eyebrow="Journey"
        title={
          <>
            Education, certifications and{' '}
            <span className="text-chalk underline decoration-[#0b7a3e]/50 decoration-2 underline-offset-4">
              the work in between
            </span>
            .
          </>
        }
        description="A diploma in AI & Machine Learning, an engineering degree alongside it, and a habit of shipping on the side."
      >
        <Reveal>
          <div
            className="no-scrollbar mb-9 flex items-center gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter journey entries"
          >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7a3e] ${
                filter === f.value
                  ? 'border-[#0b7a3e]/30 bg-[#0b7a3e]/[0.06] text-chalk'
                  : 'border-black/10 bg-white text-mist hover:border-[#0b7a3e]/25 hover:text-chalk'
              }`}
            >
              {f.label}
            </button>
          ))}
          <span
            aria-live="polite"
            aria-atomic="true"
            className="ml-auto shrink-0 whitespace-nowrap font-mono text-[10px] tabular-nums text-mist/70"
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
          className="absolute left-[19px] top-0 hidden w-px bg-gradient-to-b from-[#0b7a3e]/25 via-[#0b7a3e]/[0.12] to-transparent md:block"
          style={reduced ? { height: '100%' } : undefined}
          initial={reduced ? false : { height: 0 }}
          whileInView={{ height: '100%' }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: reduced ? 0 : 1.8, ease: [0.22, 1, 0.36, 1] }}
        />

        <div className="space-y-4">
          {shown.map(({ entry, i }) => {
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
                {/* Node */}
                <div className="absolute left-0 top-6 z-10 hidden md:block">
                  <div className="relative grid h-[38px] w-[38px] place-items-center rounded-xl border border-black/15 bg-white shadow-[0_0_0_5px_rgba(255,255,255,1)] transition-all duration-500 group-hover:border-[#0b7a3e]/40">
                    <Icon className={`h-4 w-4 ${meta.color}`} />
                    <span className="absolute inset-0 animate-pulse-ring rounded-xl border border-[#0b7a3e]/20" />
                  </div>
                </div>

                <div className="glass card-hover shine relative overflow-hidden rounded-2xl p-5 sm:p-6 md:p-7">
                  {/* Left accent */}
                  <span className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#0b7a3e]/35 via-[#0b7a3e]/[0.15] to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`font-mono text-[9px] uppercase tracking-[0.2em] ${meta.color}`}
                    >
                      {meta.label}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-mist/40" />
                    <span className="font-mono text-[10px] text-mist/70">{entry.period}</span>
                    {entry.current && (
                      <span className="flex items-center gap-1.5 rounded-full border border-[#0b7a3e]/25 bg-transparent px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-[#0b7a3e]/80">
                        <span className="h-1 w-1 rounded-full bg-[#0b7a3e]/70 glow-dot" />
                        current
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setHiddenNotes((prev) => ({ ...prev, [i]: !prev[i] }))}
                      aria-expanded={notesOpen}
                      aria-controls={`journey-notes-${i}`}
                      className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 font-mono text-[8px] uppercase tracking-[0.14em] text-mist/80 transition-colors hover:border-[#0b7a3e]/30 hover:text-[#0b7a3e]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7a3e]"
                    >
                      <span aria-hidden className="ascii text-[10px] leading-none">
                        {notesOpen ? '−' : '+'}
                      </span>
                      {notesOpen
                        ? 'Hide notes'
                        : `Show ${entry.points.length} ${entry.points.length === 1 ? 'note' : 'notes'}`}
                    </button>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-chalk sm:text-xl">
                    {entry.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] font-medium text-chalk">
                    <span
                      aria-hidden
                      className="mr-1.5 inline-block h-1 w-1 rounded-full bg-[#0b7a3e]/60 align-middle"
                    />
                    {entry.org}
                    <span className="ml-2 font-mono text-[11px] font-normal text-mist/70">
                      · {entry.location}
                    </span>
                  </p>

                  <ul
                    id={`journey-notes-${i}`}
                    className={`mt-3.5 space-y-2 ${notesOpen ? 'block' : 'hidden'}`}
                  >
                    {entry.points.map((p, pi) => (
                      <motion.li
                        key={p}
                        initial={reduced ? false : { opacity: 0, x: -8 }}
                        whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: reduced ? 0 : 0.1 + pi * 0.07, duration: reduced ? 0 : 0.45 }}
                        className="flex gap-2.5 text-[13px] leading-relaxed text-mist"
                      >
                        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#0b7a3e]/50" />
                        {p}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Achievement badges */}
      <Reveal delay={0.1}>
        <div className="mt-14">
          <div className="mb-5 flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#0b7a3e]/70">
              Badges &amp; recognition
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-[#0b7a3e]/25 to-transparent" />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
            {achievements.map((a, i) => (
              <motion.div
                key={a.title}
                initial={reduced ? false : { opacity: 0, y: 20, rotateX: -12 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  delay: reduced ? 0 : i * 0.07,
                  duration: reduced ? 0 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={reduced ? undefined : { scale: 1.03, y: -4 }}
                className="glass card-hover group flex items-center gap-3 rounded-xl px-3 py-3 sm:gap-3.5 sm:px-4 sm:py-3.5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-abyss/70 text-lg ring-1 ring-black/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 sm:h-10 sm:w-10 sm:text-xl">
                  {a.emoji}
                </span>
                <div className="min-w-0">
                  <div className="break-words font-display text-[12px] font-semibold leading-snug tracking-tight text-chalk sm:text-[13.5px]">
                    {a.title}
                  </div>
                  <div className="mt-0.5 break-words font-mono text-[8.5px] leading-snug text-mist/80 sm:text-[10px]">
                    {a.detail}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        </Reveal>
      </Section>
    </MotionConfig>
  )
}
