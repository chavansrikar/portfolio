/**
 * Skills — toolkit grouped by discipline with ASCII tiles.
 *
 * Conveys: a real, usable stack rather than a logo wall. Tiles scramble on
 * hover and open an honest note about where each tool was actually used.
 */

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { skillCategories, skills, type Skill } from '@/data/site'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { SkillTile } from './ui/SkillTile'
import { ShowMore } from './ui/ShowMore'
import { SkillDetail } from './ui/SkillDetail'

const INITIAL_VISIBLE = 12

export function Skills() {
  const [cat, setCat] = useState<string>('All')
  const [showAll, setShowAll] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const isWide = useMediaQuery('(min-width: 1024px)')
  const cats = ['All', ...skillCategories]

  const filtered = useMemo(
    () => (cat === 'All' ? skills : skills.filter((s) => s.category === cat)),
    [cat]
  )
  const visible = isWide || showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE)
  const remaining = filtered.length - visible.length

  // Group the tools that are currently visible. The tile's own category label
  // is hover-only, so an explicit heading makes each group readable at a glance.
  const groups: { category: string; items: { skill: Skill; index: number }[] }[] = []
  visible.forEach((skill, index) => {
    let group = groups.find((g) => g.category === skill.category)
    if (!group) {
      group = { category: skill.category, items: [] }
      groups.push(group)
    }
    group.items.push({ skill, index })
  })

  return (
    <Section
      id="skills"
      feature="skills"
      index="06"
      eyebrow="Toolkit"
      title={
        <>
          A stack that <span className="accent-underline">actually ships</span>.
        </>
      }
      description="Hover a tile, tap it for a short note on where I use it. Everything else is noise."
    >
      {/* Filter row — wraps on small screens, with a quiet summary. */}
      <Reveal>
        <div className="mb-8">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter skills by category"
          >
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c)
                  setShowAll(false)
                }}
                aria-pressed={cat === c}
                className={`inline-flex min-h-10 shrink-0 items-center border-2 border-[#111] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.08em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:min-h-11 sm:px-4 sm:text-[10px] sm:tracking-[0.14em] ${
                  cat === c
                    ? 'bg-[#e2462f] text-[#111] shadow-[3px_3px_0_#111]'
                    : 'bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
            <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
              {filtered.length} tools
            </span>
            <span className="h-1 w-1 bg-[#111]/50" />
            <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
              project-driven · no self-scores
            </span>
          </div>
        </div>
      </Reveal>

      {/* Category groups — all 35 real-logo tiles, no clamped section text. */}
      <motion.div layout className="space-y-10">
        {groups.map((group, gi) => (
          <section key={group.category} aria-label={group.category}>
            {/* 1. marker + meta row → 2. title */}
            <div className="mb-4 flex items-center gap-3 border-b-2 border-[#111] pb-3">
              <span
                aria-hidden
                className="ascii grid h-9 w-9 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] text-[10px] leading-none"
              >
                └
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                  toolkit
                </span>
                <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                  {String(gi + 1).padStart(2, '0')}
                </span>
              </div>
              <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#111]">
                {String(group.items.length).padStart(2, '0')}
              </span>
            </div>
            <h3 className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#111]">
              {group.category}
            </h3>
            <motion.div
              layout
              className="flex flex-wrap justify-start gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8"
            >
              <AnimatePresence mode="popLayout">
                {group.items.map(({ skill, index }) => (
                  <SkillTile
                    key={skill.name}
                    label={skill.name}
                    category={skill.category}
                    index={index}
                    onOpen={() => setSelected(skill.name)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </section>
        ))}
      </motion.div>

      {remaining > 0 && (
        <ShowMore remaining={remaining} label="tools" onClick={() => setShowAll(true)} />
      )}

      {/* Single terminal line */}
      <Reveal delay={0.12}>
        <div className="mt-14 border-t-2 border-[#111] pt-6">
          <pre
            className="ascii border-2 border-[#111] bg-[#fbf9f2] p-3 font-mono text-[9px] shadow-[3px_3px_0_#111] sm:text-[10px] lg:text-[11px]"
            style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.55 }}
          >
            {[
              '$ stack --list',
              `  ${['python', 'typescript', 'mediapipe', 'tensorflow', 'next.js', 'opencv', 'yolov8', 'gradio', 'streamlit', 'sqlalchemy', 'node.js', 'scikit-learn', 'sanity', 'tailwind', 'sqlite', 'huggingface', 'docker', 'fastapi', 'plotly', 'pandas'].join(' · ')}`,
              '  status       : always learning',
            ].join('\n')}
          </pre>
        </div>
      </Reveal>

      <AnimatePresence>
        {selected && (
          <SkillDetail key="skill-detail" name={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </Section>
  )
}
