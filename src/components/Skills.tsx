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

  const avg = Math.round(
    filtered.reduce((sum, s) => sum + s.level, 0) / (filtered.length || 1)
  )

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
      index="04"
      eyebrow="Toolkit"
      title={
        <>
          A stack that{' '}
          <span className="text-chalk underline decoration-[#0b7a3e]/50 decoration-2 underline-offset-4">
            actually ships
          </span>
          .
        </>
      }
      description="Hover a tile, tap it for a short note on where I use it. Everything else is noise."
    >
      {/* Filter row — one scrollable strip on small screens, with a quiet summary. */}
      <Reveal>
        <div className="mb-9">
          <div
            className="no-scrollbar flex gap-2 overflow-x-auto pb-2"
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
                className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7a3e] ${
                  cat === c
                    ? 'border-[#0b7a3e]/30 bg-[#0b7a3e]/[0.06] text-chalk'
                    : 'border-black/10 bg-white text-mist hover:border-[#0b7a3e]/25 hover:text-chalk'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mist/70">
            <span>{filtered.length} tools</span>
            <span className="h-1 w-1 rounded-full bg-mist/30" />
            <span>avg {avg}%</span>
          </div>
        </div>
      </Reveal>

      {/* Category groups — all 35 real-logo tiles, no clamped section text. */}
      <motion.div layout className="space-y-10">
        {groups.map((group) => (
          <section key={group.category} aria-label={group.category}>
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-black/10 pb-2.5">
              <span className="ascii text-[10px] leading-none opacity-60">└</span>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-chalk">
                {group.category}
              </h3>
              <span className="font-mono text-[10px] tabular-nums text-mist/70">
                {String(group.items.length).padStart(2, '0')}
              </span>
            </div>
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
        <div className="mt-14 border-t border-black/10 pt-6">
          <pre className="overflow-x-auto font-mono text-[10px] leading-relaxed text-mist/70 sm:text-[11.5px]">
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
