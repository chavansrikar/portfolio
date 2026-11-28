type Props = {
  index: string
  label: string
  reverse?: boolean
  /** Seconds for one full scroll. */
  speed?: number
}

const RAIL = '░▒▓█ · + × : ─────── · ░▒▓█ · × + : ────── · '
/** A shorter row for phones: same glyph family, far less repeated noise. */
const MOBILE_RAIL = '░▒▓ · ── · '

/**
 * A moving ASCII rail between sections.
 *
 * Two identical copies of the glyph row scroll at -50% for a seamless
 * loop. Pure CSS transform on the compositor — no JS per frame.
 */
export function AsciiDivider({ index, label, reverse = false, speed = 38 }: Props) {
  const row = RAIL.repeat(4)
  const mobileRow = MOBILE_RAIL.repeat(3)
  return (
    <div
      aria-hidden
      className="relative z-10 overflow-hidden border-y border-black/[0.06] bg-white/70 py-1 sm:py-[7px]"
    >
      <div className="flex items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <span className="ascii shrink-0 text-[10px] leading-none text-[#0b7a3e]/30 opacity-40">
          ╞
        </span>

        <div className="mask-fade-x relative min-w-0 flex-1 overflow-hidden">
          <div
            className={`flex w-max ${reverse ? 'animate-marquee-rev' : 'animate-marquee'}`}
            style={{ animationDuration: `${speed}s` }}
          >
            {/* Two identical copies keep the -50% loop seamless at either size. */}
            <span className="ascii whitespace-pre text-[10px] leading-none text-mist/20 opacity-25 sm:hidden">
              {mobileRow}
            </span>
            <span className="ascii whitespace-pre text-[10px] leading-none text-mist/20 opacity-25 sm:hidden">
              {mobileRow}
            </span>
            <span className="ascii hidden whitespace-pre text-[10px] leading-none text-mist/20 opacity-25 sm:block">
              {row}
            </span>
            <span className="ascii hidden whitespace-pre text-[10px] leading-none text-mist/20 opacity-25 sm:block">
              {row}
            </span>
          </div>
        </div>

        <span className="ascii shrink-0 text-[9px] leading-none tracking-[0.14em] text-[#0b7a3e]/40 opacity-50">
          [ {index} / {label} ]
        </span>

        <span className="ascii shrink-0 text-[10px] leading-none text-[#0b7a3e]/30 opacity-40">
          ╡
        </span>
      </div>
    </div>
  )
}