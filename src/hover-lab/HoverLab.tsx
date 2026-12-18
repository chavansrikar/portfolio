/**
 * HoverLab — the standalone gallery of 20 world-famous hover effects.
 *
 * Conveys: a reference shelf for choosing what belongs on the portfolio.
 * Every card plays a live recreation, names where the pattern became famous
 * and explains the technique; Keep/Cut picks persist locally and feed a
 * copyable shortlist. The kept picks are adapted onto the main portfolio
 * separately; this page remains a standalone preview shelf.
 */

import { useEffect, useRef, useState } from 'react'
import { asset } from '@/lib/assets'
import { Button } from '@/components/ui/Button'
import {
  hoverEffects,
  hoverGroups,
  type HoverCategory,
  type HoverEffect,
} from './catalog'
import { HoverDemo } from './demos'

type Decision = 'keep' | 'cut'
type Decisions = Record<number, Decision>
type CopyStatus = 'idle' | 'copied' | 'manual'

/** localStorage key for the Hover Lab Keep/Cut checklist. */
export const HOVER_DECISION_STORAGE_KEY = 'srikar:hover-lab-v1'

const TOTAL = hoverEffects.length

const CATEGORY_SHORT: Record<HoverCategory, string> = {
  buttons: 'Buttons',
  cards: 'Cards',
  type: 'Type',
  cursor: 'Cursor',
}

/** Load persisted Keep/Cut marks, ignoring unknown ids and bad JSON. */
function loadDecisions(): Decisions {
  try {
    const raw = localStorage.getItem(HOVER_DECISION_STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Decisions = {}
    const record = parsed as Record<string, unknown>
    for (const effect of hoverEffects) {
      const value = record[String(effect.id)]
      if (value === 'keep' || value === 'cut') out[effect.id] = value
    }
    return out
  } catch {
    return {}
  }
}

/** Grouped plain-text shortlist matching the numbered Hover Lab shelf. */
export function buildHoverShortlist(decisions: Decisions): string {
  const kept = hoverEffects.filter((effect) => decisions[effect.id] === 'keep')
  const cut = hoverEffects.filter((effect) => decisions[effect.id] === 'cut')
  const open = hoverEffects.filter((effect) => !decisions[effect.id])
  const lines = (items: HoverEffect[]) =>
    items.length
      ? items.map(
          (effect) =>
            `  #${effect.id} ${effect.title} — ${effect.origin} [${CATEGORY_SHORT[effect.category]}]`
        )
      : ['  —']
  return [
    'HOVER LAB SHORTLIST — Chavan Srikar',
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

function padId(id: number): string {
  return String(id).padStart(2, '0')
}

type CardProps = {
  effect: HoverEffect
  decision?: Decision
  onDecide: (id: number, choice: Decision) => void
  replayKey: number
  onReplay: () => void
}

function EffectCard({
  effect,
  decision,
  onDecide,
  replayKey,
  onReplay,
}: CardProps) {
  const keepActive = decision === 'keep'
  const cutActive = decision === 'cut'
  const dark = effect.tone === 'dark'

  return (
    <article
      id={`effect-${effect.id}`}
      data-effect={effect.id}
      data-decision={decision ?? 'undecided'}
      className="scroll-mt-28 flex min-w-0 flex-col overflow-hidden border-2 border-[#111] bg-[#fbf9f2]"
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#111] px-3 py-2">
        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#555]">
          #{padId(effect.id)} · {CATEGORY_SHORT[effect.category]}
        </span>
        <button
          type="button"
          onClick={onReplay}
          aria-label={`Replay effect ${effect.id}: ${effect.title}`}
          className="inline-flex min-h-8 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#111] shadow-[2px_2px_0_#111] hover:bg-[#f1eee3]"
        >
          ↻ Replay
        </button>
      </div>

      <div
        data-testid={`hover-demo-${effect.id}`}
        className="relative flex min-h-[270px] flex-1 items-center justify-center overflow-hidden p-4 sm:p-5"
        style={{
          minHeight: 270,
          backgroundColor: dark ? '#0b0b0b' : '#f1eee3',
          backgroundImage: dark
            ? 'radial-gradient(rgba(246,243,231,0.08) 1px, transparent 1px)'
            : 'var(--grid-paper)',
          backgroundSize: dark ? '18px 18px' : undefined,
        }}
      >
        <span
          aria-hidden
          className={`pointer-events-none absolute left-2 top-1 font-mono text-[11px] leading-none ${
            dark ? 'text-[#f6f3e7]/35' : 'text-[#0b0b0b]/35'
          }`}
        >
          ┌
        </span>
        <span
          aria-hidden
          className={`pointer-events-none absolute right-2 top-1 font-mono text-[11px] leading-none ${
            dark ? 'text-[#f6f3e7]/35' : 'text-[#0b0b0b]/35'
          }`}
        >
          ┐
        </span>
        <span
          aria-hidden
          className={`pointer-events-none absolute bottom-1 left-2 font-mono text-[11px] leading-none ${
            dark ? 'text-[#f6f3e7]/35' : 'text-[#0b0b0b]/35'
          }`}
        >
          └
        </span>
        <span
          aria-hidden
          className={`pointer-events-none absolute bottom-1 right-2 font-mono text-[11px] leading-none ${
            dark ? 'text-[#f6f3e7]/35' : 'text-[#0b0b0b]/35'
          }`}
        >
          ┘
        </span>
        <div className="relative z-10 flex w-full items-center justify-center">
          <HoverDemo key={`${effect.id}-${replayKey}`} id={effect.id} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-2.5 border-t-2 border-[#111] p-4">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="min-w-0">
            <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#942513]">
              {effect.origin}
            </p>
            <h3 className="mt-0.5 font-display text-xl font-bold leading-tight tracking-tight text-[#111]">
              <span className="mr-1.5 font-mono text-[12px] text-[#555]">
                #{padId(effect.id)}
              </span>
              {effect.title}
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center border-2 border-[#111] bg-[#f1eee3] px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-[#111]">
            {CATEGORY_SHORT[effect.category]}
          </span>
        </div>

        <p className="text-[13px] leading-relaxed text-[#333]">{effect.blurb}</p>

        <p className="border-l-2 border-[#e2462f] pl-2.5 font-mono text-[9.5px] leading-relaxed text-[#555]">
          <span className="font-bold uppercase tracking-[0.12em] text-[#111]">
            How it works:
          </span>{' '}
          {effect.technique}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {effect.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center border border-[#111]/25 bg-[#f1eee3] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-[#555]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-[#111]/15 pt-3">
          <button
            type="button"
            data-decision-button="keep"
            aria-pressed={keepActive}
            aria-label={`Keep effect ${effect.id}: ${effect.title}`}
            onClick={() => onDecide(effect.id, 'keep')}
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
            aria-label={`Cut effect ${effect.id}: ${effect.title}`}
            onClick={() => onDecide(effect.id, 'cut')}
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
    </article>
  )
}

export function HoverLab() {
  const [decisions, setDecisions] = useState<Decisions>(loadDecisions)
  const [replayKeys, setReplayKeys] = useState<Record<number, number>>({})
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')
  const copyTimer = useRef<number | undefined>(undefined)
  const shortlistRef = useRef<HTMLTextAreaElement>(null)

  // The lab always uses the paper theme, whatever the main site saved.
  useEffect(() => {
    document.documentElement.dataset.theme = 'paper'
  }, [])

  // Persist picks locally so a reload keeps the shortlist intact.
  useEffect(() => {
    try {
      localStorage.setItem(HOVER_DECISION_STORAGE_KEY, JSON.stringify(decisions))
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

  const kept = hoverEffects.filter((effect) => decisions[effect.id] === 'keep').length
  const cut = hoverEffects.filter((effect) => decisions[effect.id] === 'cut').length
  const open = TOTAL - kept - cut
  const shortlistText = buildHoverShortlist(decisions)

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
    <div id="hover-lab" className="min-h-screen bg-[#f6f3e7] text-[#111]">
      <header className="sticky top-0 z-50 border-b-2 border-[#111] bg-[#f6f3e7]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5">
          <a
            href="#hover-lab"
            className="flex min-w-0 items-center gap-2"
            aria-label="Back to top of Hover Lab"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[4px] border-2 border-[#111] bg-[#111] font-mono text-[11px] font-bold text-[#f6f3e7]">
              HL
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-[13px] font-bold leading-tight tracking-tight text-[#111]">
                Hover Lab
              </span>
              <span className="block font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#555]">
                20 famous effects · live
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
              href={asset('/motion-preview.html')}
              data-testid="motion-review-link"
              className="inline-flex min-h-9 items-center justify-center border-2 border-[#111] bg-[#fbf9f2] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] hover:bg-[#f1eee3]"
            >
              Motion review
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

      <section className="relative overflow-hidden border-b-2 border-[#111] bg-[#f1eee3]">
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
              Hover Lab · 20 live effects
            </span>
            <h1 className="mt-4 max-w-2xl font-display text-[clamp(1.7rem,5.2vw,3rem)] font-black leading-[1.05] tracking-[-0.035em] text-[#111]">
              The hover effects the whole web borrows from.
            </h1>
            <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-[#333] sm:text-[15px]">
              Twenty famous patterns from Awwwards agencies, Apple, Stripe, Linear,
              Vercel, Codrops and friends — rebuilt live in the ASCII-motion style.
              Hover each stage, mark <strong>Keep</strong> or <strong>Cut</strong>,
              then copy the shortlist to decide what gets built into your portfolio.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button href="#effect-1" variant="primary">
                Start with #1 Magnetic
              </Button>
              <Button href={asset('/')} variant="ghost">
                Open main portfolio
              </Button>
            </div>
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
                  <strong className="text-[#111]">1.</strong> Hover (or focus / tap)
                  each live stage to feel the effect.
                </li>
                <li>
                  <strong className="text-[#111]">2.</strong> Press ↻ Replay on
                  one-shot demos to see the entrance again.
                </li>
                <li>
                  <strong className="text-[#111]">3.</strong> Mark Keep or Cut, then
                  copy the grouped shortlist at the bottom.
                </li>
              </ol>
            </div>
            <nav aria-label="Hover effect categories" className="flex flex-wrap gap-1.5">
              {hoverGroups.map((group) => (
                <a
                  key={group.key}
                  href={`#category-${group.key}`}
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

      <main data-testid="hover-lab">
        {hoverGroups.map((group) => {
          const items = hoverEffects.filter((effect) => effect.category === group.key)
          return (
            <section
              key={group.key}
              id={`category-${group.key}`}
              data-category={group.key}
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
                    {items.length} effects
                  </span>
                </div>

                <div className="grid items-stretch gap-4 lg:grid-cols-2">
                  {items.map((effect) => (
                    <EffectCard
                      key={effect.id}
                      effect={effect}
                      decision={decisions[effect.id]}
                      onDecide={decide}
                      replayKey={replayKeys[effect.id] ?? 0}
                      onReplay={() => replay(effect.id)}
                    />
                  ))}
                </div>
              </div>
            </section>
          )
        })}

        <section id="shortlist" className="scroll-mt-24 bg-[#f1eee3] py-10">
          <div className="mx-auto w-full max-w-6xl px-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <span className="ui-chip border-2 bg-[#fbf9f2] font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#111]">
                  Shortlist · #1–#20
                </span>
                <h2 className="mt-2 font-display text-2xl font-black tracking-tight text-[#111] sm:text-3xl">
                  Your keep / cut shortlist.
                </h2>
                <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#333]">
                  Saved locally under{' '}
                  <code className="font-mono text-[11px]">{HOVER_DECISION_STORAGE_KEY}</code>.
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
                aria-label="Copyable Hover Lab shortlist"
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
          <span>Hover Lab · preview only · noindex</span>
          <span className="flex flex-wrap items-center gap-3">
            <a
              href={asset('/motion-preview.html')}
              className="border-b-2 border-[#111] pb-0.5 text-[#111] hover:text-[#942513]"
            >
              Motion review →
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
