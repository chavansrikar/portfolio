type Props = {
  index: string
  label: string
}

/**
 * A quiet, static rule between sections. One 2px ink line with a single
 * centred label chip on cream grid paper — no marquee, no loop, no glyph
 * clutter around the required `[ index / LABEL ]` text.
 */
export function AsciiDivider({ index, label }: Props) {
  return (
    <div
      aria-hidden
      data-testid="section-divider"
      className="relative z-10 border-t-2 border-[#111] bg-[#f1eee3] px-[var(--space-4)] py-[var(--space-2)] sm:px-[var(--space-6)] sm:py-[var(--space-3)]"
    >
      <div className="flex justify-center">
        <span className="ui-chip whitespace-nowrap border-2 bg-[#ffd400] font-mono text-[9px] uppercase tracking-[0.1em] text-[#111] sm:text-[10px]">
          [ {index} / {label} ]
        </span>
      </div>
    </div>
  )
}
