type Props = {
  index: string
  label: string
}

/**
 * A quiet, static ASCII rule between sections. No marquee, no copies, no loop —
 * just a short glyph motif and the section index rendered as one hairline.
 */
export function AsciiDivider({ index, label }: Props) {
  return (
    <div
      aria-hidden
      data-testid="section-divider"
      className="relative z-10 border-t border-black/[0.06] bg-white/70 py-1 sm:py-[7px]"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 sm:gap-x-4 sm:px-6">
        <span className="ascii shrink-0 whitespace-pre text-[10px] leading-none text-[#0b7a3e]/30 opacity-40">
          ╞  ░▒▓ ────  ▓▒░  ╡
        </span>
        <span className="ascii shrink-0 text-[9px] leading-none tracking-[0.14em] text-[#0b7a3e]/40 opacity-50">
          [ {index} / {label} ]
        </span>
      </div>
    </div>
  )
}
