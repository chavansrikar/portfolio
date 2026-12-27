/**
 * Impact — the high-impact ledger, directly under the hero.
 *
 * Conveys: proof before claims, in the fewest marks possible. Four verified
 * results — NASA first place, VBYLD state selection, Budget Quest score and
 * GitHub stars — sit in one ruled strip, each linked to its evidence.
 */

import { motion } from 'framer-motion'
import { Reveal } from './ui/Reveal'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { ArrowUpRightIcon } from './ui/icons'

type Highlight = {
  value: string
  label: string
  detail: string
  href: string
  external?: boolean
}

const HIGHLIGHTS: readonly Highlight[] = [
  {
    value: '1st',
    label: 'NASA Space Apps 2026',
    detail: 'Warangal local event · ATLAS Earth',
    href: '#nasa',
  },
  {
    value: '8 / 13',
    label: 'VBYLD 2026 state level',
    detail: 'Selected for the final interview round',
    href: 'https://lnkd.in/p/d5VwF7Dm',
    external: true,
  },
  {
    value: '83%',
    label: 'Budget Quest 2026',
    detail: 'MY Bharat · national-level quiz',
    href: 'https://www.linkedin.com/posts/chavansrikar_learningneverstops-mybharat-budget2026-activity-7424484938600615936-MoEO',
    external: true,
  },
  {
    value: '45',
    label: 'GitHub stars',
    detail: 'Across 36 public repos',
    href: '#github',
  },
]

/** Cell dividers for a two-column phone grid that becomes four across on desktop. */
const CELL_RULES = [
  'border-b-2 border-r-2 lg:border-b-0',
  'border-b-2 lg:border-b-0 lg:border-r-2',
  'border-r-2',
  '',
] as const

/** A minimal, linked band of verified results — the first thing under the hero. */
export function Impact() {
  const reduced = usePrefersReducedMotion()

  return (
    <section
      id="impact"
      data-annotate="impact"
      aria-labelledby="impact-title"
      className="relative border-b-2 border-[#111] bg-[#f1eee3] py-6 sm:py-8"
    >
      <h2 id="impact-title" className="sr-only">
        Verified achievements at a glance
      </h2>
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="mb-3 flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-[#111] sm:text-[10px]">
            <span aria-hidden className="inline-block h-2.5 w-2.5 border-2 border-[#111] bg-[#e2462f]" />
            Highlights · verified
          </p>
        </Reveal>
        <motion.ul
          className="grid grid-cols-2 border-2 border-[#111] bg-[#fbf9f2] shadow-[4px_4px_0_#111] lg:grid-cols-4"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {HIGHLIGHTS.map((item, i) => (
            <li key={item.label} className={`border-[#111] ${CELL_RULES[i]}`}>
              <a
                href={item.href}
                {...(item.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                className="group flex h-full min-h-[6.5rem] flex-col p-3.5 transition-colors hover:bg-[#f1eee3] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#e2462f] sm:min-h-[7rem] sm:p-4"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="font-display text-[28px] font-black leading-none tracking-tight text-[#111] sm:text-4xl">
                    {item.value}
                  </span>
                  <ArrowUpRightIcon
                    aria-hidden
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111]/55 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#111]"
                  />
                </span>
                <span className="mt-2.5 block font-mono text-[9px] font-bold uppercase leading-snug tracking-[0.14em] text-[#111] sm:text-[10px]">
                  {item.label}
                </span>
                <span className="mt-1 block font-mono text-[10px] leading-snug text-[#444] sm:text-[11px]">
                  {item.detail}
                </span>
              </a>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
