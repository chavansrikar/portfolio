/**
 * MotionPreview — the standalone motion-review gallery page.
 *
 * Conveys: a calm, paper-themed decision surface for all 30 portfolio
 * animations. Each numbered card plays a live demo with a Replay control,
 * carries its real trigger/cost notes and a Keep/Cut toggle saved in
 * localStorage, and feeds a copyable shortlist at the bottom. The main
 * portfolio is linked but never modified from here.
 */

import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { motion, useScroll, useSpring } from 'framer-motion'
import { asset } from '@/lib/assets'
import {
  useMediaQuery,
  usePrefersReducedMotion,
} from '@/hooks/useMediaQuery'
import { Button } from '@/components/ui/Button'
import {
  groups,
  previewAnimations,
  type PreviewAnimation,
} from './catalog'
import { MotionDemo } from './demos'

type Decision = 'keep' | 'cut'
type Decisions = Record<number, Decision>
type CopyStatus = 'idle' | 'copied' | 'manual'

/** localStorage key for the Keep/Cut checklist. */
export const DECISION_STORAGE_KEY = 'srikar:motion-review-v1'

const TOTAL = previewAnimations.length

/** Load persisted Keep/Cut marks, ignoring unknown ids and bad JSON. */
function loadDecisions(): Decisions {
  try {
    const raw = localStorage.getItem(DECISION_STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Decisions = {}
    const record = parsed as Record<string, unknown>
    for (const animation of previewAnimations) {
      const value = record[String(animation.id)]
      if (value === 'keep' || value === 'cut') out[animation.id] = value
    }
    return out
  } catch {
    return {}
  }
}

/** Grouped plain-text shortlist matching the numbered review list. */
export function buildShortlist(decisions: Decisions): string {
  const kept = previewAnimations.filter((a) => decisions[a.id] === 'keep')
  const cut = previewAnimations.filter((a) => decisions[a.id] === 'cut')
  const open = previewAnimations.filter((a) => !decisions[a.id])
  const lines = (items: PreviewAnimation[]) =>
    items.length
      ? items.map((a) => `  #${a.id} ${a.title}`)
      : ['  —']
  return [
    'MOTION REVIEW SHORTLIST — Chavan Srikar',
    `Keep (${kept.length})`,
    ...lines(kept),
    '',
    `Cut (${cut.length})`,
    ...lines(cut),
    '',
    `Undecided (${open.length})`,
    ...lines(open),
  ].join('\n')
}

/** Two-digit display number. */
function padId(id: number): string {
  return String(id).padStart(2, '0')
}

function verdictTone(animation: PreviewAnimation): string {
  switch (animation.verdict) {
    case 'Optimize':
      return 'bg-[#e2462f] text-[#111]'
    case 'Cut candidate':
      return 'bg-[#111] text-[#fbf9f2]'
    case 'Trim':
      return 'bg-[#f1eee3] text-[#111]'
    case 'Optional':
      return 'bg-[#f1eee3] text-[#555]'
    default:
      return 'bg-[#fbf9f2] text-[#111]'
  }
}

type CardProps = {
  animation: PreviewAnimation
  decision?: Decision
  onDecide: (id: number, choice: Decision) => void
  replayKey: number
  onReplay: () => void
  lenisOn: boolean
  lenisAvailable: boolean
  onToggleLenis: () => void
}

function AnimationCard({
  animation,
  decision,
  onDecide,
  replayKey,
  onReplay,
  lenisOn,
  lenisAvailable,
  onToggleLenis,
}: CardProps) {
  const keepActive = decision === 'keep'
  const cutActive = decision === 'cut'

  return (
    <article
      id={`animation-${animation.id}`}
      data-animation={animation.id}
      data-decision={decision ?? 'undecided'}
      className="scroll-mt-28 overflow-hidden border-2 border-[#111] bg-[#fbf9f2]"
    >
      <div className="grid lg:grid-cols-12">
        {/* Live demo stage */}
        <div className="flex min-w-0 flex-col border-b-2 border-[#111] lg:col-span-7 lg:border-b-0 lg:border-r-2">
          <div className="flex items-center justify-between gap-2 border-b border-[#111]/15 px-3 py-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#555]">
              #{padId(animation.id)} · live demo
            </span>
            <button
              type="button"
              onClick={onReplay}
              aria-label={`Replay animation ${animation.id}: ${animation.title}`}
              className="inline-flex min-h-8 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[2px_2px_0_#111] hover:bg-[#f1eee3]"
            >
              ↻ Replay
            </button>
          </div>
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#f6f3e7] p-3 sm:p-4"
            style={{ minHeight: 280 }}
          >
            <MotionDemo
              key={`${animation.id}-${replayKey}`}
              id={animation.id}
              lenisOn={lenisOn}
              lenisAvailable={lenisAvailable}
              onToggleLenis={onToggleLenis}
            />
          </div>
        </div>

        {/* Notes + decision */}
        <div className="flex min-w-0 flex-col gap-3 p-4 lg:col-span-5 lg:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#942513]">
                {animation.where}
              </p>
              <h3 className="mt-1 font-display text-lg font-bold leading-tight tracking-tight text-[#111] sm:text-xl">
                <span className="mr-1.5 font-mono text-[12px] text-[#555]">
                  #{padId(animation.id)}
                </span>
                {animation.title}
              </h3>
            </div>
            <span
              className={`inline-flex shrink-0 items-center border-2 border-[#111] font-mono text-[9px] font-bold uppercase tracking-[0.08em] ${verdictTone(animation)}`}
            >
              {animation.verdict}
            </span>
          </div>

          <dl className="space-y-2 text-[12.5px] leading-relaxed">
            <div>
              <dt className="font-mono text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#942513]">
                Trigger
              </dt>
              <dd className="mt-0.5 text-[#333]">{animation.trigger}</dd>
            </div>
            <div>
              <dt className="font-mono text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#942513]">
                Performance &amp; cost
              </dt>
              <dd className="mt-0.5 text-[#333]">{animation.cost}</dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              data-decision-button="keep"
              aria-pressed={keepActive}
              aria-label={`Keep animation ${animation.id}: ${animation.title}`}
              onClick={() => onDecide(animation.id, 'keep')}
              className={`inline-flex min-h-11 items-center justify-center border-2 border-[#111] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${
                keepActive
                  ? 'bg-[#e2462f] text-[#111] shadow-[3px_3px_0_#111]'
                  : 'bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]'
              }`}
            >
              {keepActive ? '✓ Keep' : 'Keep'}
            </button>
            <button
              type="button"
              data-decision-button="cut"
              aria-pressed={cutActive}
              aria-label={`Cut animation ${animation.id}: ${animation.title}`}
              onClick={() => onDecide(animation.id, 'cut')}
              className={`inline-flex min-h-11 items-center justify-center border-2 border-[#111] px-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${
                cutActive
                  ? 'bg-[#111] text-[#fbf9f2] shadow-[3px_3px_0_#111]'
                  : 'bg-[#fbf9f2] text-[#111] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]'
              }`}
            >
              {cutActive ? '✕ Cut' : 'Cut'}
            </button>
            <span className="ml-auto font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#555]">
              {decision ? `Marked ${decision}` : 'Undecided'}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

export function MotionPreview() {
  const [decisions, setDecisions] = useState<Decisions>(loadDecisions)
  const [replayKeys, setReplayKeys] = useState<Record<number, number>>({})
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')
  const copyTimer = useRef<number | undefined>(undefined)
  const shortlistRef = useRef<HTMLTextAreaElement>(null)

  const reduced = usePrefersReducedMotion()
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const lenisAvailable = finePointer && !reduced
  const [lenisOn, setLenisOn] = useState(true)
  const lenisActive = lenisAvailable && lenisOn

  const { scrollYProgress } = useScroll()
  const springProgress = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 38,
    mass: 0.5,
  })

  // The preview always uses the paper theme, whatever the main site saved.
  useEffect(() => {
    document.documentElement.dataset.theme = 'paper'
  }, [])

  // Persist the checklist locally so a reload keeps every decision.
  useEffect(() => {
    try {
      localStorage.setItem(DECISION_STORAGE_KEY, JSON.stringify(decisions))
    } catch {
      /* storage unavailable — decisions stay in memory */
    }
  }, [decisions])

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
    },
    []
  )

  // Lenis is the demo for animation #2: one permanent rAF loop while ON,
  // skipped on touch and reduced motion just like the main portfolio.
  useEffect(() => {
    if (!lenisActive) return
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    })
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [lenisActive])

  const kept = previewAnimations.filter((a) => decisions[a.id] === 'keep').length
  const cut = previewAnimations.filter((a) => decisions[a.id] === 'cut').length
  const open = TOTAL - kept - cut
  const shortlistText = buildShortlist(decisions)

  const decide = (id: number, choice: Decision) => {
    setDecisions((prev) => {
      const next = { ...prev }
      if (next[id] === choice) delete next[id]
      else next[id] = choice
      return next
    })
  }

  const replay = (id: number) => {
    setReplayKeys((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
  }

  const copyShortlist = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(shortlistText)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
      shortlistRef.current?.focus()
      shortlistRef.current?.select()
    }
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopyStatus('idle'), 2400)
  }

  return (
    <div className="min-h-screen bg-[#f6f3e7] text-[#111]">
      {/* Sticky header with the page-scroll progress rail (also demo #10). */}
      <header className="sticky top-0 z-50 border-b-2 border-[#111] bg-[#f6f3e7]/95 backdrop-blur">
        <motion.div
          aria-hidden
          data-testid="preview-progress"
          className="absolute inset-x-0 top-0 h-1 origin-left bg-[#e2462f]"
          style={{ scaleX: reduced ? scrollYProgress : springProgress }}
        />
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5">
          <a
            href="#top"
            className="flex min-w-0 items-center gap-2"
            aria-label="Back to top of motion review"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] font-mono text-[11px] font-bold text-[#111]">
              CS
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-[13px] font-bold leading-tight tracking-tight text-[#111]">
                Motion Review
              </span>
              <span className="block font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#555]">
                30 animations · live demos
              </span>
            </span>
          </a>
          <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
            <div
              data-testid="decision-counts"
              className="inline-flex items-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111]"
            >
              Keep {kept} · Cut {cut} · Open {open}
            </div>
            <button
              type="button"
              data-testid="copy-shortlist"
              onClick={() => void copyShortlist()}
              className="inline-flex min-h-9 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] hover:bg-[#e2462f]"
            >
              {copyStatus === 'copied' ? 'Copied ✓' : 'Copy list'}
            </button>
            <a
              href={asset('/hover-lab.html')}
              data-testid="hover-lab-link"
              className="inline-flex min-h-9 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] hover:bg-[#f1eee3]"
            >
              Hover lab →
            </a>
            <a
              href={asset('/')}
              className="inline-flex min-h-9 items-center justify-center border-2 border-[#111] bg-[#e2462f] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] transition-transform hover:-translate-y-0.5"
            >
              ← Portfolio
            </a>
          </div>
        </div>
      </header>

      {/* Intro */}
      <section
        id="top"
        className="relative scroll-mt-24 overflow-hidden border-b-2 border-[#111] bg-[#f1eee3]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(17,17,17,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.07) 1px, transparent 1px)',
            backgroundSize: '34px 34px',
          }}
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:py-10">
          <div className="min-w-0">
            <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]">
              <span
                aria-hidden
                className="inline-block h-1.5 w-1.5 animate-blink rounded-full bg-[#e2462f]"
              />
              Motion preview · 30 animations
            </span>
            <h1 className="mt-4 max-w-2xl font-display text-[clamp(1.7rem,5.2vw,3rem)] font-black leading-[1.05] tracking-[-0.035em] text-[#111]">
              See every animation live, then keep or cut it.
            </h1>
            <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-[#333] sm:text-[15px]">
              Every numbered card plays the real animation (or a faithful live
              recreation) with a Replay control. Mark <strong>Keep</strong> or{' '}
              <strong>Cut</strong> on each one — picks stay in this browser, and the
              copyable shortlist at the bottom maps one-to-one to the numbered list.
              The main portfolio is untouched.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button href="#animation-1" variant="primary">
                Start with #1 Nova
              </Button>
              <Button href={asset('/')} variant="ghost">
                Open main portfolio
              </Button>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-[#333]">
              Looking for inspiration beyond your own site?{' '}
              <a
                href={asset('/hover-lab.html')}
                className="border-b-2 border-[#111] font-bold text-[#111] hover:text-[#942513]"
              >
                Browse 20 world-famous hover effects in the Hover Lab →
              </a>
            </p>
            <p className="mt-3 font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#555]">
              Paper theme forced · noindex · preview build only
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-2.5">
            <div className="rounded-[4px] border-2 border-[#111] bg-[#fbf9f2] p-3">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#942513]">
                How to review
              </p>
              <ol className="mt-2 space-y-1.5 text-[12px] leading-snug text-[#333]">
                <li>
                  <strong className="text-[#111]">1.</strong> Start with #1 Nova —
                  compare current vs optimized side by side.
                </li>
                <li>
                  <strong className="text-[#111]">2.</strong> Replay one-shots
                  (#22–#30) and hover the pointer demos.
                </li>
                <li>
                  <strong className="text-[#111]">3.</strong> Mark Keep/Cut, then
                  copy the shortlist from the bottom.
                </li>
              </ol>
            </div>
            <nav aria-label="Animation groups" className="flex flex-wrap gap-1.5">
              {groups.map((group) => (
                <a
                  key={group.key}
                  href={`#group-${group.key}`}
                  className="inline-flex min-h-9 items-center border-2 border-[#111] bg-[#fbf9f2] px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f]"
                >
                  {group.label}
                  <span className="ml-1.5 text-[#555]">{group.range}</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <main data-testid="motion-preview">
        {groups.map((group) => {
          const items = previewAnimations.filter((a) => a.group === group.key)
          return (
            <section
              key={group.key}
              id={`group-${group.key}`}
              data-group={group.key}
              className="scroll-mt-24 border-b-2 border-[#111] py-8 sm:py-10"
            >
              <div className="mx-auto w-full max-w-6xl px-4">
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]">
                      {group.label} · {group.range}
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-black tracking-tight text-[#111] sm:text-3xl">
                      {group.title}
                    </h2>
                    <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#333]">
                      {group.blurb}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#555]">
                    {items.length} animations
                  </span>
                </div>

                <div className="space-y-5 sm:space-y-6">
                  {items.map((animation) => (
                    <AnimationCard
                      key={animation.id}
                      animation={animation}
                      decision={decisions[animation.id]}
                      onDecide={decide}
                      replayKey={replayKeys[animation.id] ?? 0}
                      onReplay={() => replay(animation.id)}
                      lenisOn={lenisActive}
                      lenisAvailable={lenisAvailable}
                      onToggleLenis={() => setLenisOn((v) => !v)}
                    />
                  ))}
                </div>
              </div>
            </section>
          )
        })}

        {/* Shortlist */}
        <section id="shortlist" className="scroll-mt-24 bg-[#f1eee3] py-10">
          <div className="mx-auto w-full max-w-6xl px-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]">
                  Shortlist · #1–#30
                </span>
                <h2 className="mt-2 font-display text-2xl font-black tracking-tight text-[#111] sm:text-3xl">
                  Your keep / cut shortlist.
                </h2>
                <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#333]">
                  Saved locally under <code className="font-mono text-[11px]">{DECISION_STORAGE_KEY}</code>.
                  Nothing leaves this browser — copy the grouped list and send it back.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111]">
                  Keep {kept}
                </span>
                <span className="inline-flex items-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111]">
                  Cut {cut}
                </span>
                <span className="inline-flex items-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111]">
                  Open {open}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-start">
              <textarea
                ref={shortlistRef}
                data-testid="shortlist-text"
                readOnly
                aria-label="Copyable motion review shortlist"
                value={shortlistText}
                rows={12}
                className="w-full resize-y px-3 py-2.5 font-mono text-[11px] leading-relaxed text-[#111]"
              />
              <div className="flex flex-col gap-2 lg:w-[210px]">
                <button
                  type="button"
                  data-testid="copy-shortlist-bottom"
                  onClick={() => void copyShortlist()}
                  className="inline-flex min-h-11 items-center justify-center border-2 border-[#111] bg-[#e2462f] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[3px_3px_0_#111]"
                >
                  {copyStatus === 'copied' ? 'Copied ✓' : 'Copy shortlist'}
                </button>
                <button
                  type="button"
                  data-testid="clear-decisions"
                  disabled={kept + cut === 0}
                  onClick={() => setDecisions({})}
                  className="inline-flex min-h-11 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[3px_3px_0_#111] hover:bg-[#f1eee3]"
                >
                  Clear all
                </button>
                <p
                  data-testid="copy-status"
                  role="status"
                  aria-live="polite"
                  className="min-h-[2.2rem] font-mono text-[9px] font-bold uppercase leading-relaxed tracking-[0.1em] text-[#555]"
                >
                  {copyStatus === 'copied'
                    ? 'Copied to clipboard ✓'
                    : copyStatus === 'manual'
                      ? 'Clipboard blocked — text selected, press Ctrl/Cmd+C'
                      : 'Copy puts the grouped shortlist on your clipboard.'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-[#111] bg-[#fbf9f2]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#555]">
          <span>Motion review · preview only · noindex</span>
          <span className="flex flex-wrap items-center gap-3">
            <a
              href={asset('/hover-lab.html')}
              className="border-b-2 border-[#111] pb-0.5 text-[#111] hover:text-[#942513]"
            >
              Hover lab →
            </a>
            <a
              href={asset('/')}
              className="border-b-2 border-[#111] pb-0.5 text-[#111] hover:text-[#942513]"
            >
              Back to portfolio →
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
