/**
 * Builds — newest shipped products and tools.
 *
 * Conveys: momentum. Live tools, a small SaaS, client work and the studio
 * behind them, each with status and destination links. A slim hover-speed
 * ticker of build names sits above the grid, and card titles lift letter by
 * letter on hover/focus. Mobile starts with a short list and expands on demand.
 */

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { recentBuilds } from '@/data/site'
import type { Build } from '@/data/site'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { TiltCard } from './ui/TiltCard'
import { ShowMore } from './ui/ShowMore'
import { HoverMarquee } from './ui/HoverMarquee'
import { SplitLetters } from './ui/SplitLetters'
import { ArrowUpRightIcon, GithubIcon, ExternalLinkIcon } from './ui/icons'

const INITIAL_VISIBLE = 4

const STATUS_STYLE: Record<Build['status'], string> = {
  Live: 'border-2 border-[#111] bg-[#e2462f] text-[#111] shadow-[3px_3px_0_#111]',
  Beta: 'border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111]',
  Building: 'border-2 border-[#111] bg-[#fbf9f2] text-[#555] shadow-[3px_3px_0_#111]',
}

export function Builds() {
  const [showAll, setShowAll] = useState(false)
  const isWide = useMediaQuery('(min-width: 1024px)')
  const visible = isWide || showAll ? recentBuilds : recentBuilds.slice(0, INITIAL_VISIBLE)
  const remaining = recentBuilds.length - visible.length

  return (
    <Section
      id="builds"
      feature="builds"
      index="05"
      eyebrow="Latest builds"
      title={
        <>
          Shipping <span className="accent-underline">products, not just demos</span>.
        </>
      }
      description="The newest things out of the workshop — live tools, a small SaaS, client sites and the studio behind them."
    >
      <Reveal>
        <div className="mb-8 overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[3px_3px_0_#111]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b-2 border-[#111] bg-[#f1eee3] px-3 py-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111] sm:text-[10px]">
            <span aria-hidden>$</span>
            <span>ls ./builds --sort=recent</span>
            <span className="ml-auto border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
              {String(visible.length).padStart(2, '0')} / {String(recentBuilds.length).padStart(2, '0')}
            </span>
          </div>
          {/* Decorative speed-controlled ticker; the same names sit in the cards below. */}
          <HoverMarquee items={recentBuilds.map((build) => build.name)} />
        </div>
      </Reveal>

      <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((build, i) => (
            <motion.div
              key={build.slug}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: Math.min(i, 5) * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <BuildCard build={build} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {remaining > 0 && (
        <ShowMore remaining={remaining} label="builds" onClick={() => setShowAll(true)} />
      )}
    </Section>
  )
}

function BuildCard({ build }: { build: Build }) {
  // The status badge is also a shortcut to the live destination when one
  // exists — clicking the red LIVE chip should take you straight there.
  const statusHref = build.status === 'Building' ? undefined : (build.live ?? build.repo)
  // Collapsed on mobile by default; content mounts only when opened so cards
  // stay compact and no hidden text is laid out inside the clipped card frame.
  const [notesOpen, setNotesOpen] = useState(false)

  return (
    <TiltCard max={6} className="h-full" glare={false}>
      <article
        data-cursor={build.live || build.repo ? 'OPEN' : 'none'}
        className="group relative flex h-full flex-col overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[5px_5px_0_#111] transition-transform hover:-translate-y-0.5"
      >
        {/* Same ASCII corner frame as the project cards. */}
        <div
          aria-hidden
          className="ascii pointer-events-none absolute inset-2.5 z-20 font-mono text-[10px] leading-none opacity-0 transition-opacity duration-300 group-hover:opacity-70"
        >
          <span className="absolute left-0 top-0">┌</span>
          <span className="absolute right-0 top-0">┐</span>
          <span className="absolute bottom-0 left-0">└</span>
          <span className="absolute bottom-0 right-0">┘</span>
        </div>

        <div className="relative flex flex-1 flex-col gap-4 p-5 sm:p-6">
          {/* 1. marker + category / year → status */}
          <div className="flex items-center gap-3">
            <span className="ascii grid h-11 w-11 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] font-mono text-xl leading-none transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
              {build.ascii}
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
              <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                {build.kind}
              </span>
              <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                {build.year}
              </span>
            </div>
            {statusHref ? (
              <a
                href={statusHref}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Open live site for ${build.name}`}
                data-cursor="OPEN"
                className={`inline-flex min-h-11 shrink-0 items-center gap-1 px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${STATUS_STYLE[build.status]}`}
              >
                {build.status}
                <ArrowUpRightIcon className="h-2.5 w-2.5" aria-hidden />
              </a>
            ) : (
              <span
                className={`inline-flex min-h-11 shrink-0 items-center px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${STATUS_STYLE[build.status]}`}
              >
                {build.status}
              </span>
            )}
          </div>

          {/* 2–3. title → tagline */}
          <div>
            <h3
              aria-label={build.name}
              className="break-words font-display text-base font-bold leading-snug tracking-tight text-[#111] sm:text-lg"
            >
              <SplitLetters text={build.name} />
            </h3>
            <p className="mt-1.5 font-mono text-[11px] font-bold uppercase leading-relaxed tracking-[0.1em] text-[#111]">
              {build.tagline}
            </p>
          </div>

          {/* 4. Full description — never clamped, so mobile never cuts a sentence. */}
          <p className="text-[13px] leading-relaxed text-[#222]">{build.description}</p>

          {/* 5. metrics → tags */}
          {build.metrics && (
            <div className="grid grid-cols-3 gap-2 border-2 border-[#111] bg-[#f1eee3] p-3">
              {build.metrics.map((m) => (
                <div key={m.label} className="text-center">
                  <div className="font-display text-[13px] font-bold text-[#111]">
                    {m.value}
                  </div>
                  <div className="mt-0.5 font-mono text-[8px] uppercase leading-tight tracking-[0.1em] text-[#111]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {build.stack.slice(0, 4).map((s) => (
              <span
                key={s}
                className="border-2 border-[#111] bg-[#f1eee3] px-2 py-0.5 font-mono text-[9px] uppercase text-[#111]"
              >
                {s}
              </span>
            ))}
            {build.stack.length > 4 && (
              <span className="border-2 border-[#111] px-2 py-0.5 font-mono text-[9px] text-[#111]">
                +{build.stack.length - 4}
              </span>
            )}
          </div>

          {/* Collapsed disclosure keeps cards scannable on mobile. */}
          <div className="border-t-2 border-[#111]/15 pt-2">
            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              aria-expanded={notesOpen}
              className="inline-flex min-h-11 items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
            >
              <span aria-hidden className="ascii text-[10px] leading-none">
                {notesOpen ? '−' : '+'}
              </span>
              Problem &amp; what I learned
            </button>
            {notesOpen && (
              <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-[#222]">
                <p>
                  <strong className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                    Problem:{' '}
                  </strong>
                  {build.problem}
                </p>
                <p>
                  <strong className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                    Learned:{' '}
                  </strong>
                  {build.learned}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 6. Actions */}
        <div className="relative mt-auto flex flex-wrap items-center gap-2 border-t-2 border-[#111] px-5 py-3.5 sm:px-6">
          {build.live && (
            <a
              href={build.live}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Open live site for ${build.name}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
            >
              <ExternalLinkIcon className="h-3.5 w-3.5" />
              Live site
              <ArrowUpRightIcon className="h-3 w-3" />
            </a>
          )}
          {build.repo && (
            <a
              href={build.repo}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Open source for ${build.name}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-3 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              Source
            </a>
          )}
          {!build.live && !build.repo && (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#444]">
              &gt; launch in progress_
            </span>
          )}
        </div>
      </article>
    </TiltCard>
  )
}
