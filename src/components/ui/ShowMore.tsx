/**
 * ShowMore — compact "load more" chip for long lists on small screens.
 *
 * Conveys: there is more to see without forcing an endless scroll.
 */

type Props = {
  remaining: number
  label?: string
  onClick: () => void
  className?: string
}

/**
 * Compact "load more" control used where a long list would otherwise turn
 * into an endless mobile scroll. It is the same centred, square-edged chip
 * as the other controls, with the one-shot scan on mount preserved.
 */
export function ShowMore({ remaining, label = 'more', onClick, className = '' }: Props) {
  return (
    <div className={`mt-[var(--space-8)] flex justify-center sm:mt-[var(--space-12)] ${className}`}>
      <button
        type="button"
        onClick={onClick}
        aria-label={`Show ${remaining} ${label}`}
        className="ui-chip group relative inline-flex min-h-[var(--space-12)] items-center justify-center gap-[var(--space-2)] border-2 bg-[#fbf9f2] font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
      >
        <span className="relative z-10">
          show {remaining} {label}
        </span>
        <span
          aria-hidden
          className="font-mono text-[10px] leading-none transition-transform duration-300 group-hover:translate-y-0.5"
        >
          ↓
        </span>
        {/* one-shot scan on mount */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#e2462f]/70 to-transparent"
          style={{ animation: 'show-more-scan 1.8s cubic-bezier(0.45, 0, 0.55, 1) 0.2s 1 both' }}
        />
      </button>
    </div>
  )
}
