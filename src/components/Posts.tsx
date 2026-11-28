import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { postArt, postGlyph, posts } from '@/data/site'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { Button } from './ui/Button'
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
          Notes from the <span className="text-[#0b7a3e]">build</span>.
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
                  className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7a3e] ${
                    active === i
                      ? 'bg-black/[0.05] ring-1 ring-black/10'
                      : 'bg-black/[0.025] hover:bg-black/[0.05]'
                  }`}
                >
                  <span
                    className={`ascii grid h-10 w-10 shrink-0 place-items-center rounded-lg text-base leading-none ${
                      active === i ? 'text-[#0b7a3e]' : 'text-mist/70'
                    }`}
                  >
                    {postGlyph[p.title] ?? '·'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-1.5">
                      <LinkedinIcon className="mt-0.5 h-3 w-3 shrink-0 text-mist/60" />
                      <span
                        className={`break-words font-display text-[13px] font-semibold leading-snug tracking-tight transition-colors sm:text-[13.5px] ${
                          active === i ? 'text-chalk' : 'text-mist'
                        }`}
                      >
                        {p.title}
                      </span>
                    </span>
                    <span className="mt-1 block break-words font-mono text-[9px] uppercase tracking-[0.12em] text-mist/70">
                      {p.date} · {p.tags[0]}
                    </span>
                  </span>
                  <ArrowUpRightIcon
                    className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                      active === i ? 'text-[#0b7a3e]' : 'text-mist/50'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Active post */}
        <Reveal delay={0.08}>
          <div className="flex h-full min-h-[20rem] flex-col overflow-hidden rounded-xl bg-black/[0.025]">
            <div className="flex min-h-[8.5rem] items-center justify-center overflow-hidden border-b border-[#0b7a3e]/10 bg-[#0b7a3e]/[0.04] px-4 py-4">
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
                    className="ascii-3d-sm text-center text-[#0b7a3e] opacity-[0.45]"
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
                    <LinkedinIcon className="h-4 w-4 text-[#0b7a3e]" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist/80">
                      {post.date} · LinkedIn
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-mist/70">
                    post.{String(active + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold leading-tight tracking-tight text-chalk sm:text-2xl">
                  {post.title}
                </h3>

                <p className="mt-3 flex-1 text-[14px] leading-relaxed text-mist">
                  {post.excerpt}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-black/[0.04] px-2 py-1 font-mono text-[9.5px] text-[#0b7a3e]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6">
                  <Button
                    href={post.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    variant="ghost"
                    className="!min-h-10 !px-5 !py-2.5 !text-[12.5px]"
                    dataCursor="OPEN"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                    Read on LinkedIn
                    <ExternalLinkIcon className="h-3.5 w-3.5 opacity-60" />
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
