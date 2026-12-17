/**
 * Philosophy — engineering principles and the AI-native workflow.
 *
 * Conveys: what I believe about building software and where agents belong
 * in the loop. The closing band is explicit: agents accelerate
 * implementation; understanding, validation and decisions stay human.
 */

import { aiWorkflow, engineeringPhilosophy } from '@/data/site'
import { Section } from './ui/Section'
import { Reveal, RevealGroup, RevealItem } from './ui/Reveal'

/**
 * Engineering philosophy + the place AI agents occupy in the loop.
 * The closing band states the boundary explicitly: agents accelerate
 * implementation; understanding, validation and decisions stay human.
 */
export function Philosophy() {
  return (
    <Section
      id="philosophy"
      feature="philosophy"
      index="01"
      eyebrow="Engineering philosophy"
      title={
        <>
          Build to understand. <span className="accent-underline">Validate to trust.</span>
        </>
      }
      description="Six working principles, and an honest account of where AI accelerates the loop."
    >
      <RevealGroup className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {engineeringPhilosophy.map((item) => (
          <RevealItem key={item.id}>
            <div className="flex h-full flex-col border-2 border-[#111] bg-[#fbf9f2] p-5 shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5">
              <div className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111]">
                <span className="border-2 border-[#111] bg-[#f1eee3] px-1.5 py-0.5">
                  {item.id}
                </span>
                <span className="ascii" aria-hidden>
                  ◆
                </span>
                <span>principle</span>
              </div>
              <h3 className="mt-4 font-display text-base font-bold leading-tight tracking-tight text-[#111]">
                {item.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#222]">{item.body}</p>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal delay={0.08}>
        <div className="mt-12">
          <div className="mb-5 flex items-center gap-3 border-b-2 border-[#111] pb-3">
            <span
              aria-hidden
              className="ascii grid h-9 w-9 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] text-[10px]"
            >
              ›
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#111]">
              <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                ai-native workflow
              </span>
              <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                human in the loop, every stage
              </span>
            </div>
          </div>

          {/* One row per stage: what I own vs. what the agent helps with. */}
          <div className="divide-y-2 divide-[#111] border-2 border-[#111] bg-[#fbf9f2] shadow-[4px_4px_0_#111]">
            <div className="hidden grid-cols-[1.1fr_1.45fr_1.45fr] gap-4 border-b-2 border-[#111] bg-[#f1eee3] px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#111] md:grid sm:px-6">
              <span>Stage</span>
              <span>I own / decide</span>
              <span>AI agent assists</span>
            </div>
            {aiWorkflow.map((step) => (
              <div
                key={step.id}
                className="grid grid-cols-1 gap-2 px-4 py-4 md:grid-cols-[1.1fr_1.45fr_1.45fr] md:gap-4 sm:px-6"
              >
                <div className="flex items-center gap-2">
                  <span className="border-2 border-[#111] bg-[#f1eee3] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#111]">
                    {step.id}
                  </span>
                  <h3 className="font-display text-sm font-bold tracking-tight text-[#111]">
                    {step.title}
                  </h3>
                </div>
                <p className="text-[13px] leading-relaxed text-[#222]">
                  <span className="mr-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#555] md:hidden">
                    human:
                  </span>
                  {step.human}
                </p>
                <p className="text-[13px] leading-relaxed text-[#222]">
                  <span className="mr-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#555] md:hidden">
                    ai:
                  </span>
                  {step.ai}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-2 border-[#111] bg-[#111] px-4 py-4 font-mono text-[11px] font-bold uppercase leading-relaxed tracking-[0.12em] text-[#e2462f] sm:px-6 sm:text-[12px]">
            &gt; AI accelerates implementation. Engineering judgment, system understanding,
            validation and decision-making stay essential.
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
