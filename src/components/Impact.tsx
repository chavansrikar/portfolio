/**
 * Impact — compact band of verified results directly under the hero.
 *
 * Conveys: proof before claims. NASA first place, VBYLD selection, Budget
 * Quest score and GitHub stars at a glance, each in a hard-shadow card.
 */

import { motion } from 'framer-motion'
import { Reveal } from './ui/Reveal'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

/** A compact, high-impact band of verified results directly under the hero. */
export function Impact() {
  const reduced = usePrefersReducedMotion()

  const items = [
    {
      value: '1st',
      label: 'NASA Space Apps 2026',
      detail: 'Warangal local event · ATLAS Earth',
    },
    {
      value: '8 / 13',
      label: 'VBYLD 2026 state level',
      detail: 'Selected for the final interview round',
    },
    {
      value: '83%',
      label: 'Budget Quest 2026',
      detail: 'MY Bharat · national-level quiz',
    },
    {
      value: '35',
      label: 'GitHub stars',
      detail: 'Across 32 public repos',
    },
  ]

  return (
    <section
      id="impact"
      data-annotate="impact"
      aria-labelledby="impact-title"
      className="relative border-y-2 border-[#111] bg-[#f1eee3] py-8 sm:py-10"
    >
      <h2 id="impact-title" className="sr-only">
        Verified achievements at a glance
      </h2>
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="mb-5 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#111]">
            <span className="inline-block h-2.5 w-2.5 border-2 border-[#111] bg-[#e2462f]" />
            Proof of work · verified
          </p>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              className="border-2 border-[#111] bg-[#fbf9f2] px-4 py-4 shadow-[3px_3px_0_#111] sm:px-5 sm:py-5"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: reduced ? 0 : 0.5,
                delay: reduced ? 0 : i * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="font-display text-2xl font-black leading-none tracking-tight text-[#111] sm:text-3xl">
                {item.value}
              </div>
              <div className="mt-3 font-mono text-[10px] font-bold uppercase leading-snug tracking-[0.14em] text-[#111]">
                {item.label}
              </div>
              <div className="mt-1 font-mono text-[10px] leading-snug text-[#444]">
                {item.detail}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
