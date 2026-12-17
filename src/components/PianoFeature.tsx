/**
 * PianoFeature — PianoLab case study.
 *
 * Conveys: craft and range beyond dashboards. Browser audio, music theory
 * and interaction design, with a CSS piano keyboard as the visual hook.
 */

import { pianoCaseStudy } from '@/data/site'
import { Section } from './ui/Section'
import { Reveal, RevealGroup, RevealItem } from './ui/Reveal'
import { ArrowUpRightIcon, GithubIcon } from './ui/icons'

/** A small CSS keyboard used as a quiet, dependency-free visual motif. */
function Keybed() {
  const white = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K']
  const black = [
    { left: '10.7%', key: 'W' },
    { left: '21.4%', key: 'E' },
    { left: '42.9%', key: 'T' },
    { left: '53.6%', key: 'Y' },
    { left: '64.3%', key: 'U' },
  ]
  return (
    <div
      aria-hidden
      data-annotate="piano-keys"
      className="relative h-24 w-full select-none sm:h-28"
    >
      <div className="flex h-full w-full gap-[2px] border-2 border-[#111] bg-[#111] p-[2px]">
        {white.map((k) => (
          <div
            key={k}
            className="relative flex flex-1 items-end justify-center bg-[#fbf9f2] pb-1.5 font-mono text-[9px] font-bold text-[#111]"
          >
            {k}
            {k === 'A' && <span className="absolute bottom-4 text-[8px] text-[#942513]">C4</span>}
          </div>
        ))}
      </div>
      {black.map((b) => (
        <div
          key={b.key}
          style={{ left: b.left }}
          className="absolute top-[2px] flex h-[58%] w-[7.2%] items-end justify-center border-2 border-[#111] bg-[#111] pb-1 font-mono text-[8px] font-bold text-[#e2462f]"
        >
          {b.key}
        </div>
      ))}
    </div>
  )
}

export function PianoFeature() {
  return (
    <Section
      id="piano"
      feature="piano"
      index="04"
      eyebrow="Featured experiment"
      title={
        <>
          A piano built <span className="accent-underline">from scratch</span>.
        </>
      }
      description="A hardware–software boundary experiment: the keyboard and speakers are the machine's, everything between them is written in the browser."
    >
      <Reveal>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div className="flex flex-col gap-4 border-2 border-[#111] bg-[#fbf9f2] p-5 shadow-[4px_4px_0_#111] sm:p-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
              <span className="border-2 border-[#111] bg-[#f1eee3] px-1.5 py-0.5">
                {pianoCaseStudy.eyebrow}
              </span>
              <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                {pianoCaseStudy.year}
              </span>
            </div>

            <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-[#111] sm:text-2xl">
              {pianoCaseStudy.title}
            </h3>
            <p className="text-[13.5px] leading-relaxed text-[#222] sm:text-sm">
              {pianoCaseStudy.summary}
            </p>

            <div className="grid grid-cols-3 gap-2 border-2 border-[#111] bg-[#f1eee3] p-3">
              {pianoCaseStudy.metrics.map((m) => (
                <div key={m.label} className="text-center">
                  <div className="font-display text-lg font-black leading-none text-[#111]">
                    {m.value}
                  </div>
                  <div className="mt-1 font-mono text-[8px] uppercase leading-tight tracking-[0.1em] text-[#111]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap gap-2 border-t-2 border-[#111] pt-4">
              <a
                href={pianoCaseStudy.repo}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111] bg-[#111] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#e2462f] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <GithubIcon className="h-4 w-4" />
                Source repository
                <ArrowUpRightIcon className="h-3 w-3" />
              </a>
              <a
                href="#work"
                className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                Case study in Work
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="border-2 border-[#111] bg-[#fbf9f2] p-5 shadow-[4px_4px_0_#111] sm:p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#111]">
                Signal path
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#111]">
                <span className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1.5">keyboard / touch</span>
                <span aria-hidden className="ascii">→</span>
                <span className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1.5">input mapping</span>
                <span aria-hidden className="ascii">→</span>
                <span className="border-2 border-[#111] bg-[#e2462f] px-2 py-1.5">audio clock</span>
                <span aria-hidden className="ascii">→</span>
                <span className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1.5">oscillators</span>
                <span aria-hidden className="ascii">→</span>
                <span className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1.5">speakers</span>
              </div>
              <div className="mt-5">
                <Keybed />
              </div>
            </div>

            <div className="border-2 border-[#111] bg-[#fbf9f2] p-5 shadow-[4px_4px_0_#111] sm:p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#111]">
                Stack
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {pianoCaseStudy.stack.map((s) => (
                  <span
                    key={s}
                    className="border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[9px] uppercase text-[#111]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <RevealGroup className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {pianoCaseStudy.blocks.map((block, i) => (
          <RevealItem key={block.label}>
            <div className="flex h-full flex-col border-2 border-[#111] bg-[#fbf9f2] p-5 shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5">
              <div className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
                <span className="border-2 border-[#111] bg-[#f1eee3] px-1.5 py-0.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="ascii" aria-hidden>
                  ›
                </span>
                <span>case file</span>
              </div>
              <h4 className="mt-3 font-display text-sm font-bold tracking-tight text-[#111]">
                {block.label}
              </h4>
              <p className="mt-2 text-[13px] leading-relaxed text-[#222]">{block.body}</p>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  )
}
