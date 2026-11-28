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
    title: 'Rapid Idea Validation',
    desc: 'A minimal inference demo in Gradio or Streamlit to prove the concept actually works.',
    ascii: '┌─┐\n│▓│\n└─┘',
  },
  {
    n: '02',
    title: 'Model & UX Improvement',
    desc: 'Real preprocessing, fine-tuning, annotated outputs — charts, videos, scored results.',
    ascii: '╱╲\n╱  ╲\n╲  ╱\n╲╱',
  },
  {
    n: '03',
    title: 'Productionize',
    desc: 'Containerize, add tests, wire up the database and auth as the product demands.',
    ascii: '▤▥▦\n▥▦▧\n▦▧█',
  },
  {
    n: '04',
    title: 'Iterate',
    desc: 'Refine against real data and real users, then tighten the metrics that matter.',
    ascii: '↻\n↻↻\n↻↻↻',
  },
]

export function About() {
  return (
    <Section
      id="about"
      index="01"
      eyebrow="About"
      title={
        <>
          The{' '}
          <span className="text-chalk underline decoration-[#0b7a3e]/50 decoration-2 underline-offset-4">
            build-fast, harden-later
          </span>{' '}
          engineer.
        </>
      }
      description="Most of my work follows the same loop — get something running fast enough to see if the idea holds up, then go back and do it properly."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Bio, mission and focus areas */}
        <Reveal>
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-base leading-relaxed text-mist sm:text-lg">
                {profile.bio}
              </p>
              <p className="text-base leading-relaxed text-mist sm:text-lg">
                I use <span className="text-chalk">Gradio</span> and{' '}
                <span className="text-chalk">Streamlit</span> heavily for the first pass,
                and I'm comfortable moving between Python, Java and JavaScript/Node
                depending on what the project needs.
              </p>
            </div>

            {/* Mission — the education arc + the why */}
            <div className="rounded-xl border border-black/[0.06] bg-black/[0.025] p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist/60">
                The arc
              </p>
              <p className="mt-3 text-[13.5px] leading-relaxed text-mist sm:text-sm">
                {profile.mission}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] opacity-70">
                <span className="ascii">diploma · AIML ✓</span>
                <span aria-hidden className="ascii">→</span>
                <span className="ascii">btech · CSE (lateral)</span>
                <span className="ascii">TG ECET · rank 1965</span>
              </div>
            </div>

            <blockquote className="rounded-r-xl border-l-2 border-[rgb(var(--ascii-ink-rgb)/0.25)] bg-black/[0.02] px-5 py-4">
              <p className="font-display text-base font-medium leading-relaxed text-chalk sm:text-lg">
                “For a well-scoped problem where the models, APIs or data already
                exist, I can take it from concept to a clickable, working prototype
                fast — then iterate toward accuracy, robustness and a solution that
                holds up in the real world.”
              </p>
            </blockquote>

            {/* Focus areas */}
            <RevealGroup className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
              {focusAreas.map((area) => {
                const Icon = ICONS[area.icon as keyof typeof ICONS]
                return (
                  <RevealItem key={area.title}>
                    <div className="h-full rounded-xl border border-black/[0.06] bg-black/[0.025] p-4">
                      <div className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-emerald-500/[0.06]">
                        <Icon className="h-4.5 w-4.5 text-[color:var(--ascii-ink)]/80" />
                      </div>
                      <h3 className="mb-1.5 font-display text-sm font-semibold tracking-tight text-chalk">
                        {area.title}
                      </h3>
                      <p className="text-[13px] leading-relaxed text-mist/90">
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
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist/60">
              How I build
            </p>
            <div className="space-y-3">
              {BUILD_LOOP.map((step) => (
                <div
                  key={step.n}
                  className="flex items-start gap-4 rounded-xl border border-black/[0.06] bg-black/[0.025] p-4"
                >
                  <pre className="ascii shrink-0 text-[10px] text-[color:var(--ascii-ink)] opacity-70">
                    {step.ascii}
                  </pre>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="font-mono text-[10px] tracking-widest text-mist/50">
                        {step.n}
                      </span>
                      <h3 className="font-display text-[15px] font-semibold tracking-tight text-chalk">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-mist/90">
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
      <RevealGroup className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:mt-12 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0">
        <RevealItem className="w-[84%] shrink-0 snap-center sm:w-[62%] md:w-auto">
          <RecognitionCard />
        </RevealItem>

        {/* Flag photo — becomes ANSI art on hover or tap */}
        <RevealItem className="w-[84%] shrink-0 snap-center sm:w-[62%] md:w-auto">
          <div className="flex h-full flex-col overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.025]">
            <div className="relative aspect-[4/5] w-full">
              <AnsiPhoto
                src={asset('/portrait-alt.webp')}
                alt={`${profile.name} with the Indian flag in Bhongir`}
                cols={72}
              />
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--ascii-ink)]/75">
                ANSI Noise
              </p>
              <h3 className="mt-1 font-display text-sm font-bold leading-tight tracking-tight text-chalk">
                Rendered, not photographed
              </h3>
              <p className="mt-1 font-mono text-[10px] text-mist/70">
                hover to dissolve into characters
              </p>
            </div>
          </div>
        </RevealItem>
      </RevealGroup>

      <p className="mt-3 flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-mist/50 md:hidden">
        <span aria-hidden className="ascii">←</span>
        swipe
        <span aria-hidden className="ascii">→</span>
      </p>

      {/* Stats */}
      <RevealGroup className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { v: 21, s: '', l: 'Public repos', sub: 'shipped & public' },
          { v: 12, s: '', l: 'GitHub stars', sub: 'earned on open source' },
          { v: 35, s: '+', l: 'Hackathon tools', sub: 'curated & shared' },
          { v: 1, s: 'st', l: 'NASA Space Apps', sub: 'Warangal · first place' },
        ].map((stat) => (
          <RevealItem key={stat.l}>
            <div className="rounded-xl border border-black/[0.06] bg-black/[0.025] px-4 py-5 text-center sm:px-5 sm:py-6">
              <div className="relative inline-block font-display text-4xl font-black tracking-tight text-chalk sm:text-5xl">
                <Counter value={stat.v} suffix={stat.s} />
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-[color:var(--ascii-ink)]/60"
                />
              </div>
              <div className="mt-2 font-display text-sm font-semibold text-chalk">
                {stat.l}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mist/70">
                {stat.sub}
              </div>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  )
}

/** VBYLD card: the venue photo reveals on hover, or on tap via useInteractive. */
function RecognitionCard() {
  const touch = useInteractive({ duration: 3200 })
  const reveal = touch.active

  return (
    <div
      {...touch.handlers}
      data-cursor="TAP"
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-black/[0.06] bg-black/[0.025]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        {/* Certificate (default) */}
        <img
          src={asset('/my-bharat-post.webp')}
          alt="Viksit Bharat Young Leaders Dialogue 2026 — state championship participation certificate"
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            reveal ? 'opacity-0' : 'group-hover:opacity-0'
          }`}
        />
        {/* The event — revealed on hover or tap */}
        <img
          src={asset('/my-bharat-event.webp')}
          alt="VBYLD 2026 state championship venue with fellow participants"
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            reveal ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        />
      </div>

      <div className="p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--ascii-ink)]">
          VBYLD 2026
        </p>
        <h3 className="mt-1 font-display text-sm font-bold leading-tight tracking-tight text-chalk">
          Participation Certificate
        </h3>
        <p className="mt-1 font-mono text-[10px] text-mist/70">
          VBYLD 2026 · Govt. of Telangana, Youth Services
        </p>
        <p className="ascii mt-2 text-[10px] text-[color:var(--ascii-ink)] opacity-70">
          tap / hover → venue photo
        </p>
        <a
          href="https://lnkd.in/p/d5VwF7Dm"
          target="_blank"
          rel="noreferrer noopener"
          data-cursor="OPEN"
          className="mt-3 inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] text-[color:var(--ascii-ink)]/80 underline decoration-black/20 underline-offset-4 transition-colors hover:text-chalk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ascii-ink)]"
        >
          View certificate on LinkedIn
          <ArrowUpRightIcon className="h-3 w-3" aria-hidden />
        </a>
      </div>
    </div>
  )
}
