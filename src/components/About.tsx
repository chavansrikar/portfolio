/**
 * About — who I am, the education arc and how I build.
 *
 * Conveys: the human context behind the work. The bio explains the path
 * from an AI/ML diploma into B.Tech CSE, the arc card shows the route and
 * the four-step build loop shows that "AI-native" still means human
 * judgment. Includes focus areas, the VBYLD recognition card and the
 * hover-to-ANSI flag photo.
 */

import { useState } from 'react'
import { focusAreas, profile } from '@/data/site'
import { asset } from '@/lib/assets'
import { AnsiPhoto } from './AnsiPhoto'
import { useInteractive } from '@/hooks/useInteractive'
import { Section } from './ui/Section'
import { Reveal, RevealGroup, RevealItem } from './ui/Reveal'
import { Counter } from './ui/Counter'
import {
  ArrowUpRightIcon,
  BrainIcon,
  CameraIcon,
  LayersIcon,
  SparklesIcon,
} from './ui/icons'

const ICONS = {
  camera: CameraIcon,
  brain: BrainIcon,
  sparkles: SparklesIcon,
  layers: LayersIcon,
} as const

const BUILD_LOOP = [
  {
    n: '01',
    title: 'Frame the problem',
    desc: 'Who is affected, what the constraints are, and what "working" actually means.',
  },
  {
    n: '02',
    title: 'Research & architect',
    desc: 'Compare what already exists, then choose boundaries, data flow and failure handling.',
  },
  {
    n: '03',
    title: 'Build with agents, review by hand',
    desc: 'AI accelerates scaffolding and debugging; I read, understand and correct what ships.',
  },
  {
    n: '04',
    title: 'Validate against reality',
    desc: 'Real data, edge cases, latency and a person using the thing — then iterate.',
  },
]

export function About() {
  return (
    <Section
      id="about"
      feature="about"
      index="01"
      eyebrow="About"
      title={
        <>
          An engineer who <span className="accent-underline">builds to understand</span>.
        </>
      }
      description="From AI-assisted experiments to deployed systems — with the fundamentals always in view."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Bio, mission and focus areas */}
        <Reveal>
          <div className="space-y-4 sm:space-y-6">
            <div className="space-y-4">
              <p className="text-base leading-relaxed text-[#222] sm:text-lg">
                {profile.bio}
              </p>
              <p className="text-base leading-relaxed text-[#222] sm:text-lg">
                <strong className="font-bold text-[#111]">Gradio</strong> and{' '}
                <strong className="font-bold text-[#111]">Streamlit</strong> are my first pass; I move
                between Python, Java and JavaScript/Node as the project needs.
              </p>
            </div>

            {/* Mission — the education arc + the why */}
            <div className="border-2 border-[#111] bg-[#fbf9f2] p-4 shadow-[2px_2px_0_#111] sm:p-5">
              <p className="inline-flex border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111]">
                The arc
              </p>
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#222] sm:text-sm">
                {profile.mission}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                <span className="font-mono">diploma · AIML ✓</span>
                <span aria-hidden className="font-mono">→</span>
                <span className="font-mono">btech · CSE (lateral)</span>
                <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                  TG ECET · rank 1965
                </span>
              </div>
            </div>

            <blockquote className="border-l-4 border-[#111] bg-[#fbf9f2] px-4 py-3.5 shadow-[2px_2px_0_#111]">
              <p className="font-display text-base font-medium leading-relaxed text-[#111] sm:text-lg">
                “AI agents help me move faster from idea to working system. Knowing
                why that system works — and where it breaks — is the part I own.”
              </p>
            </blockquote>

            {/* Focus areas — marker + meta → title → description */}
            <RevealGroup className="grid grid-cols-1 gap-2.5 min-[340px]:grid-cols-2 sm:gap-3">
              {focusAreas.map((area) => {
                const Icon = ICONS[area.icon as keyof typeof ICONS]
                return (
                  <RevealItem key={area.title}>
                    <div className="h-full border-2 border-[#111] bg-[#fbf9f2] p-3.5 shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 sm:p-4">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] sm:h-10 sm:w-10">
                          <Icon className="h-4 w-4 text-[#111] sm:h-4.5 sm:w-4.5" />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                          <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                            focus
                          </span>
                          <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                            {area.icon}
                          </span>
                        </div>
                      </div>
                      <h3 className="mt-2.5 font-display text-[12.5px] font-semibold uppercase tracking-tight text-[#111] sm:text-sm">
                        {area.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[#222] sm:text-[13px]">
                        {area.desc}
                      </p>
                    </div>
                  </RevealItem>
                )
              })}
            </RevealGroup>
          </div>
        </Reveal>

        {/* Build loop */}
        <Reveal delay={0.1}>
          <div className="space-y-4">
            <p className="inline-flex border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111]">
              How I build
            </p>
            <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-3 lg:grid-cols-1">
              {BUILD_LOOP.map((step) => (
                <div
                  key={step.n}
                  className="flex items-start gap-3 border-2 border-[#111] bg-[#fbf9f2] p-3.5 shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 sm:gap-4 sm:p-4"
                >
                  <div className="min-w-0 flex-1">
                    {/* 1. meta row → 2. title → 3. description */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                      <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                        {step.n}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-[14px] font-semibold leading-snug tracking-tight text-[#111] sm:mt-2 sm:text-[15px]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#222] sm:text-[13px]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* Visual / recognition band */}
      <RevealGroup className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:mt-12 md:grid-cols-2">
        <RevealItem className="min-w-0">
          <RecognitionCard />
        </RevealItem>

        {/* Flag photo — becomes ANSI art on hover or tap */}
        <RevealItem className="min-w-0">
          <div
              data-annotate="about-photo"
              className="flex h-full flex-col overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[2px_2px_0_#111]"
            >
            <div className="relative aspect-[4/5] w-full">
              <AnsiPhoto
                src={asset('/portrait-alt.webp')}
                alt={`${profile.name} with the Indian flag in Bhongir`}
                cols={72}
              />
            </div>
            <div className="p-4">
              <p className="inline-flex border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
                ANSI Noise
              </p>
              <h3 className="mt-2 font-display text-sm font-bold leading-tight tracking-tight text-[#111]">
                Rendered, not photographed
              </h3>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#444]">
                hover to dissolve into characters
              </p>
            </div>
          </div>
        </RevealItem>
      </RevealGroup>

      {/* Stats — compact count band: value beside label on phones, stacked from sm. */}
      <RevealGroup className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4 lg:grid-cols-4">
        {[
          { v: 36, s: '', l: 'Public repos', sub: 'shipped & public' },
          { v: 45, s: '', l: 'GitHub stars', sub: 'earned on open source' },
          { v: 35, s: '+', l: 'Hackathon tools', sub: 'curated & shared' },
          { v: 1, s: 'st', l: 'NASA Space Apps', sub: 'Warangal · first place' },
        ].map((stat) => (
          <RevealItem key={stat.l}>
            <div className="flex h-full items-center gap-2.5 border-2 border-[#111] bg-[#fbf9f2] p-3 shadow-[2px_2px_0_#111] sm:flex-col sm:justify-center sm:gap-0 sm:p-5 sm:text-center">
              <div className="relative shrink-0 font-display text-[26px] font-black leading-none tracking-tight text-[#111] sm:text-4xl lg:text-5xl">
                <Counter value={stat.v} suffix={stat.s} />
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-1/2 hidden h-1.5 w-8 -translate-x-1/2 border border-[#111] bg-[#e2462f] sm:block"
                />
              </div>
              <div className="min-w-0">
                <div className="font-display text-[11px] font-bold uppercase leading-tight tracking-tight text-[#111] sm:mt-3 sm:text-sm sm:font-semibold">
                  {stat.l}
                </div>
                <div className="mt-0.5 font-mono text-[8.5px] uppercase leading-snug tracking-[0.06em] text-[#444] sm:mt-1 sm:text-[10px] sm:tracking-[0.12em]">
                  {stat.sub}
                </div>
              </div>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  )
}

/** VBYLD card: the venue photo reveals on hover, tap, or the toggle button. */
function RecognitionCard() {
  const touch = useInteractive({ duration: 3200 })
  const [pinned, setPinned] = useState(false)
  const reveal = touch.active || pinned

  return (
    <div
      data-annotate="vbyld"
      className="group flex h-full flex-col overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[2px_2px_0_#111]"
    >
      <div
        {...touch.handlers}
        data-cursor="TAP"
        className="relative aspect-[4/5] w-full overflow-hidden border-b-2 border-[#111]"
      >
        {/* Certificate (default) — hidden from screen readers while faded out. */}
        <img
          src={asset('/my-bharat-post.webp')}
          alt="Viksit Bharat Young Leaders Dialogue 2026 — state championship participation certificate"
          loading="lazy"
          aria-hidden={reveal}
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700"
          style={{ opacity: reveal ? 0 : 1 }}
        />
        {/* The event — revealed on hover, tap or toggle. */}
        <img
          src={asset('/my-bharat-event.webp')}
          alt="VBYLD 2026 state championship venue with fellow participants"
          loading="lazy"
          aria-hidden={!reveal}
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700"
          style={{ opacity: reveal ? 1 : 0 }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {/* 1. marker + meta */}
        <p className="inline-flex self-start border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
          VBYLD 2026
        </p>
        {/* 2. title */}
        <h3 className="font-display text-sm font-bold leading-tight tracking-tight text-[#111]">
          Participation Certificate
        </h3>
        {/* 3. tagline */}
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#555]">
          VBYLD 2026 · State Level Championship
        </p>
        {/* 4. note */}
        <p className="ascii text-[10px] uppercase">tap / hover → venue photo</p>
        {/* 6. actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t-2 border-[#111] pt-3">
          <button
            type="button"
            onClick={() => setPinned((v) => !v)}
            aria-pressed={reveal}
            className="inline-flex min-h-11 items-center gap-1.5 border-2 border-[#111] bg-[#fbf9f2] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
          >
            <span aria-hidden className="ascii text-[10px] leading-none">
              {reveal ? '◀' : '→'}
            </span>
            {reveal ? 'Show certificate' : 'Show venue photo'}
          </button>
          <a
            href="https://lnkd.in/p/d5VwF7Dm"
            target="_blank"
            rel="noreferrer noopener"
            data-cursor="OPEN"
            className="inline-flex min-h-11 items-center gap-1.5 border-2 border-[#111] bg-[#f1eee3] px-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
          >
            View certificate on LinkedIn
            <ArrowUpRightIcon className="h-3 w-3" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  )
}
