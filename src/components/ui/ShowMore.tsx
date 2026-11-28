type Props = {
  remaining: number
  label?: string
  onClick: () => void
  className?: string
}

/**
 * Compact "load more" control used where a long list would otherwise turn
 * into an endless mobile scroll. The glyph bar gets a slow one-shot scan
 * each time it mounts, so the control reads as part of the terminal theme.
 */
export function ShowMore({ remaining, label = 'more', onClick, className = '' }: Props) {
  return (
    <div className={`mt-8 flex justify-center sm:mt-10 ${className}`}>
      <button
        type="button"
        onClick={onClick}
        aria-label={`Show ${remaining} ${label}`}
        className="group relative inline-flex min-h-11 items-center gap-3 overflow-hidden border-2 border-[#111] bg-[#fbf9f2] px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#ffd400] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400]"
      >
        <span aria-hidden className="ascii text-[9px] leading-none">
          ▓▒░
        </span>
        <span className="relative z-10">
          show {remaining} {label}
        </span>
        <span
          aria-hidden
          className="ascii text-[10px] leading-none transition-transform duration-300 group-hover:translate-y-0.5"
        >
          ↓
        </span>
        {/* one-shot scan on mount */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#ffd400]/70 to-transparent"
          style={{ animation: 'show-more-scan 1.8s cubic-bezier(0.45, 0, 0.55, 1) 0.2s 1 both' }}
        />
      </button>
    </div>
  )
}
