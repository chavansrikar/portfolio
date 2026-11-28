type Props = {
  index: string
  label: string
}

/**
 * A quiet, static ASCII rule between sections. No marquee, no copies, no loop —
 * just a short glyph motif and the section index on cream grid paper.
 */
export function AsciiDivider({ index, label }: Props) {
  return (
    <div
      aria-hidden
      data-testid="section-divider"
      className="relative z-10 border-t-2 border-[#111] bg-[#f1eee3] py-1.5 sm:py-2"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 sm:gap-x-4 sm:px-6">
        <span className="ascii shrink-0 whitespace-pre text-[10px] leading-none">
          ╞  ░▒▓ ────  ▓▒░  ╡
        </span>
        <span className="ascii shrink-0 border-2 border-[#111] bg-[#ffd400] px-1.5 py-0.5 text-[9px] leading-none tracking-[0.1em]">
          [ {index} / {label} ]
        </span>
      </div>
    </div>
  )
}
