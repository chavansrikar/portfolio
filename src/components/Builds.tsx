import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { recentBuilds } from '@/data/site'
import type { Build } from '@/data/site'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { TiltCard } from './ui/TiltCard'
import { ShowMore } from './ui/ShowMore'
import { ArrowUpRightIcon, GithubIcon, ExternalLinkIcon } from './ui/icons'

const INITIAL_VISIBLE = 4

const STATUS_STYLE: Record<Build['status'], string> = {
  Live: 'border-teal-400/30 bg-teal-400/[0.08] text-teal-300',
  Beta: 'border-amber-400/30 bg-amber-400/[0.08] text-amber-300',
  Building: 'border-purple-400/30 bg-purple-400/[0.08] text-purple-300',
}

export function Builds() {
  const [showAll, setShowAll] = useState(false)
  const isWide = useMediaQuery('(min-width: 1024px)')
  const visible = isWide || showAll ? recentBuilds : recentBuilds.slice(0, INITIAL_VISIBLE)
  const remaining = recentBuilds.length - visible.length

  return (
    <Section
      id="builds"
      index="03"
      eyebrow="Latest builds"
      title={
        <>
          Shipping <span className="text-gradient-static">products, not just demos</span>.
        </>
      }
      description="The newest things out of the workshop — live tools, a small SaaS, client sites and the studio behind them."
    >
      <Reveal>
        <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-white/[0.07] py-3.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mist/70 sm:text-[11px]">
          <span className="text-teal-300/80">$</span>
          <span>ls ./builds --sort=recent</span>
          <span className="ml-auto text-purple-300/70">
            {String(visible.length).padStart(2, '0')} / {String(recentBuilds.length).padStart(2, '0')}
          </span>
        </div>
      </Reveal>

      <motion.div
        layout
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
      >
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
  return (
    <TiltCard max={6} className="h-full">
      <article
        data-cursor={build.live || build.repo ? 'OPEN' : 'none'}
        className="glass card-hover group relative flex h-full flex-col overflow-hidden rounded-2xl"
      >
        {/* Same animated ASCII corner frame as the project cards. */}
        <div
          aria-hidden
          className="ascii pointer-events-none absolute inset-2.5 z-20 font-mono text-[10px] leading-none opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          <span className="absolute left-0 top-0">┌</span>
          <span className="absolute right-0 top-0">┐</span>
          <span className="absolute bottom-0 left-0">└</span>
          <span className="absolute bottom-0 right-0">┘</span>
        </div>

        <div className="relative flex flex-1 flex-col gap-4 p-5 sm:p-6">
          {/* Icon → kind / year → status */}
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-void/50 ascii text-xl text-teal-200 backdrop-blur-sm transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
              {build.ascii}
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.18em] text-mist/60">
              <span className="text-purple-300/80">{build.kind}</span>
              <span className="h-1 w-1 rounded-full bg-mist/40" />
              <span>{build.year}</span>
            </div>
            <span
              className={`inline-flex min-h-8 shrink-0 items-center rounded-full border px-2.5 font-mono text-[9px] uppercase tracking-[0.16em] ${STATUS_STYLE[build.status]}`}
            >
              {build.status}
            </span>
          </div>

          {/* Title → tagline */}
          <div>
            <h3 className="break-words font-display text-base font-bold leading-snug tracking-tight text-chalk sm:text-lg">
              {build.name}
            </h3>
            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-teal-200/80">
              {build.tagline}
            </p>
          </div>

          {/* Full description — never clamped, so mobile never cuts a sentence. */}
          <p className="text-[13px] leading-relaxed text-mist/90">{build.description}</p>

          {/* Metrics */}
          {build.metrics && (
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/8 bg-void/40 p-3">
              {build.metrics.map((m) => (
                <div key={m.label} className="text-center">
                  <div className="font-display text-[13px] font-bold text-gradient-static">
                    {m.value}
                  </div>
                  <div className="mt-0.5 font-mono text-[8px] uppercase leading-tight tracking-[0.1em] text-mist/70">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Stack */}
          <div className="flex flex-wrap gap-1.5">
            {build.stack.slice(0, 4).map((s) => (
              <span
                key={s}
                className="rounded-md border border-white/8 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-mist/85"
              >
                {s}
              </span>
            ))}
            {build.stack.length > 4 && (
              <span className="rounded-md border border-white/8 px-2 py-0.5 font-mono text-[9px] text-mist/50">
                +{build.stack.length - 4}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="relative mt-auto flex flex-wrap items-center gap-2 border-t border-white/8 px-5 py-3.5 sm:px-6">
          {build.live && (
            <a
              href={build.live}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Open live site for ${build.name}`}
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mist transition-all duration-300 hover:border-lime-400/40 hover:text-lime-300"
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
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mist transition-all duration-300 hover:border-cyan-400/40 hover:text-cyan-300"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              Source
            </a>
          )}
          {!build.live && !build.repo && (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist/50">
              &gt; launch in progress_
            </span>
          )}
        </div>
      </article>
    </TiltCard>
  )
}
