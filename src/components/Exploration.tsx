/**
 * Exploration — honest tiers of technical interest.
 *
 * Conveys: implemented work, active learning and curiosity are different
 * things. No inflated expertise labels; each tier says exactly what it is.
 * On phones the shipped tier starts open and the other two expand on tap,
 * so the page stays scannable; desktop shows all three tiers.
 */

import { useState } from 'react'
import { technicalInterests } from '@/data/site'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal, RevealGroup, RevealItem } from './ui/Reveal'

const TIERS = [
  {
    key: 'implemented' as const,
    index: '01',
    label: 'Implemented',
    note: 'Shipped in a working project',
    mark: '✓',
  },
  {
    key: 'learning' as const,
    index: '02',
    label: 'Currently learning',
    note: 'Studying, not claiming mastery',
    mark: '~',
  },
  {
    key: 'exploring' as const,
    index: '03',
    label: 'Exploring next',
    note: 'Curiosity, with a first experiment planned',
    mark: '?',
  },
]

type TierKey = (typeof TIERS)[number]['key']

const INITIAL_OPEN: Record<TierKey, boolean> = {
  implemented: true,
  learning: false,
  exploring: false,
}

export function Exploration() {
  const isWide = useMediaQuery('(min-width: 1024px)')
  const [openTiers, setOpenTiers] = useState<Record<TierKey, boolean>>(INITIAL_OPEN)

  return (
    <Section
      id="exploration"
      feature="exploration"
      index="07"
      eyebrow="Interests & exploration"
      title={
        <>
          What I&apos;ve built, what I&apos;m <span className="accent-underline">learning</span>, what&apos;s next.
        </>
      }
      description="Three honest tiers — shipped work, active study and the areas I want to understand by building."
    >
      <RevealGroup className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
        {TIERS.map((tier) => {
          const expanded = isWide || openTiers[tier.key]
          const panelId = `exploration-${tier.key}`
          return (
            <RevealItem key={tier.key}>
              <div className="flex h-full flex-col border-2 border-[#111] bg-[#fbf9f2] shadow-[4px_4px_0_#111]">
                <div className="flex items-center gap-3 border-b-2 border-[#111] bg-[#f1eee3] px-4 py-3.5 sm:py-4">
                  <span
                    aria-hidden
                    className="ascii grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-base"
                  >
                    {tier.mark}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
                      <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                        {tier.index}
                      </span>
                      <span>tier</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold tracking-tight text-[#111]">
                      {tier.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenTiers((prev) => ({ ...prev, [tier.key]: !expanded }))
                    }
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    aria-label={`${expanded ? 'Hide' : 'Show'} ${tier.label} tier`}
                    className="grid h-11 w-11 shrink-0 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] lg:hidden"
                  >
                    <span aria-hidden className="ascii text-sm leading-none">
                      {expanded ? '−' : '+'}
                    </span>
                  </button>
                </div>
                <div
                  id={panelId}
                  hidden={!expanded}
                  className={`${expanded ? 'flex' : 'hidden'} flex-1 flex-col`}
                >
                  <p className="border-b border-[#111]/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#555]">
                    {tier.note}
                  </p>
                  <ul className="flex flex-1 flex-col divide-y divide-[#111]/15">
                    {technicalInterests[tier.key].map((item) => (
                      <li key={item.name} className="px-4 py-3">
                        <p className="font-display text-[13px] font-bold leading-tight text-[#111]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#333]">{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </RevealItem>
          )
        })}
      </RevealGroup>

      <Reveal delay={0.08}>
        <div className="mt-6 flex flex-col gap-2 border-2 border-[#111] bg-[#111] px-4 py-4 font-mono text-[11px] font-bold uppercase leading-relaxed tracking-[0.12em] text-[#e2462f] sm:flex-row sm:items-center sm:gap-4 sm:px-6">
          <span className="ascii" aria-hidden>
            $
          </span>
          <span>
            interests --honest → implemented ≠ learning ≠ exploring. I would rather show the
            difference than inflate a list.
          </span>
        </div>
      </Reveal>
    </Section>
  )
}
