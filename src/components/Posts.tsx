import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { postArt, postGlyph, posts } from '@/data/site'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { AsciiArt } from './ui/AsciiArt'
import {
  ArrowUpRightIcon,
  ExternalLinkIcon,
  LinkedinIcon,
} from './ui/icons'

export function Posts() {
  const [active, setActive] = useState(0)
  const post = posts[active]
  const art = postArt[post.title] ?? ['•']

  return (
    <Section
      id="posts"
      index="07"
      eyebrow="Writing"
      title={
        <>
          Notes from the <span className="box-decoration-clone bg-[#ffd400] px-1.5 py-0.5 text-[#111]">build</span>.
        </>
      }
      description="Posts published on LinkedIn — field notes on the AI/ML track, the hackathon circuit and shipping things that matter."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr] lg:gap-10">
        {/* Post list */}
        <Reveal>
          <ul className="space-y-2">
            {posts.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  data-cursor="READ"
                  className={`flex min-h-14 w-full items-center gap-3 border-2 border-[#111] px-3.5 py-3 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400] ${
                    active === i
                      ? 'bg-[#ffd400] text-[#111] shadow-[3px_3px_0_#111]'
                      : 'bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]'
                  }`}
                >
                  <span
                    className={`ascii grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] text-base leading-none ${
                      active === i ? 'bg-[#ffd400]' : 'bg-[#f1eee3]'
                    }`}
                  >
                    {postGlyph[p.title] ?? '·'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-1.5">
                      <LinkedinIcon className="mt-0.5 h-3 w-3 shrink-0 text-[#111]" />
                      <span className="break-words font-display text-[13px] font-semibold leading-snug tracking-tight text-[#111] sm:text-[13.5px]">
                        {p.title}
                      </span>
                    </span>
                    <span className="mt-1 block break-words font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#444]">
                      {p.date} · {p.tags[0]}
                    </span>
                  </span>
                  <ArrowUpRightIcon
                    className={`h-3.5 w-3.5 shrink-0 text-[#111] ${
                      active === i ? '' : 'opacity-60'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Active post */}
        <Reveal delay={0.08}>
          <div className="flex h-full min-h-[20rem] flex-col overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[6px_6px_0_#111]">
            <div className="flex min-h-[8.5rem] items-center justify-center overflow-hidden border-b-2 border-[#111] bg-[#f1eee3] px-4 py-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.06 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <AsciiArt
                    art={art}
                    trigger={active}
                    fontSize={7}
                    className="ascii-3d-sm text-center opacity-70"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`body-${active}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-1 flex-col p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <div className="flex items-center gap-2">
                    <LinkedinIcon className="h-4 w-4 text-[#111]" />
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                      {post.date} · LinkedIn
                    </span>
                  </div>
                  <span className="border-2 border-[#111] bg-[#ffd400] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#111]">
                    post.{String(active + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold leading-tight tracking-tight text-[#111] sm:text-2xl">
                  {post.title}
                </h3>

                <p className="mt-3 flex-1 text-[14px] leading-relaxed text-[#222]">
                  {post.excerpt}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[9px] font-bold uppercase text-[#111]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor="OPEN"
                    className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-[#111] bg-[#ffd400] px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400]"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                    Read on LinkedIn
                    <ExternalLinkIcon className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
