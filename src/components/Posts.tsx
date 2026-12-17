/**
 * Posts — LinkedIn writing feed with per-post ASCII art.
 *
 * Conveys: I think in public and explain what I build. Each post gets its
 * own character illustration that scrambles and re-settles when selected,
 * and links out to LinkedIn.
 */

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
      feature="posts"
      index="09"
      eyebrow="Writing"
      title={
        <>
          Notes from the <span className="accent-underline">build</span>.
        </>
      }
      description="Posts published on LinkedIn — field notes on the AI/ML track, the hackathon circuit and shipping things that matter."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr] lg:gap-10">
        {/* Post list — same card anatomy as the detail panel. */}
        <Reveal>
          <ul className="space-y-2">
            {posts.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  data-cursor="READ"
                  aria-pressed={active === i}
                  className={`group flex w-full flex-col gap-3 border-2 border-[#111] p-4 text-left shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${
                    active === i
                      ? 'bg-[#e2462f] text-[#111]'
                      : 'bg-[#fbf9f2] text-[#111] hover:bg-[#f1eee3]'
                  }`}
                >
                  {/* 1. marker + meta */}
                  <div className="flex items-center gap-3">
                    <span className="ascii grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] text-base leading-none">
                      {postGlyph[p.title] ?? '·'}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                      <span className="inline-flex items-center gap-1.5 border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                        <LinkedinIcon className="h-3 w-3" />
                        LinkedIn
                      </span>
                      <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                        {p.date}
                      </span>
                    </div>
                    <ArrowUpRightIcon
                      className={`h-3.5 w-3.5 shrink-0 text-[#111] ${
                        active === i ? '' : 'opacity-60'
                      }`}
                    />
                  </div>

                  {/* 2. title */}
                  <h3 className="break-words font-display text-[13px] font-semibold leading-snug tracking-tight text-[#111] sm:text-[13.5px]">
                    {p.title}
                  </h3>

                  {/* 5. tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="border-2 border-[#111] bg-[#fbf9f2] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#111]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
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
                className="flex flex-1 flex-col gap-3 p-5 sm:p-6"
              >
                {/* 1. marker + meta */}
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3]">
                    <LinkedinIcon className="h-4 w-4" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                    <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                      {post.date} · LinkedIn
                    </span>
                  </div>
                  <span className="shrink-0 border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#111]">
                    post.{String(active + 1).padStart(2, '0')}
                  </span>
                </div>

                {/* 2. title */}
                <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-[#111] sm:text-2xl">
                  {post.title}
                </h3>

                {/* 3–4. short description / full text */}
                <p className="flex-1 text-[14px] leading-relaxed text-[#222]">
                  {post.excerpt}
                </p>

                {/* 5. tags */}
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[9px] font-bold uppercase text-[#111]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* 6. actions */}
                <div className="border-t-2 border-[#111] pt-4">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor="OPEN"
                    className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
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
