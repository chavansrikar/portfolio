/**
 * Button — shared hard-shadow button in primary, ghost and outline variants.
 *
 * Conveys: tactile, printed controls. Every variant shares the 2px ink edge,
 * offset shadow, 44px tap height and hover lift, with a one-shot sheen on
 * pointer enter.
 */

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'

type Variant = 'primary' | 'ghost' | 'outline'

type Props = {
  children: ReactNode
  href?: string
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void
  variant?: Variant
  className?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit'
  ariaLabel?: string
  /** Text shown in the custom-cursor pill on hover. */
  dataCursor?: string
}

// Self-contained styling: the button/anchor look no longer depends on any
// global element rule. Every variant shares the chip primitive — 2px ink
// border, 3px hard shadow, mono caps and a 44px minimum tap height — so
// primary and ghost differ only in their resting fill.
const chipBase =
  'group relative inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-md border-2 border-[#111] px-2.5 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] shadow-[2px_2px_0_#111] transition-[background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] disabled:pointer-events-none disabled:opacity-50 sm:min-h-11 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-[12px] sm:tracking-[0.14em] sm:shadow-[3px_3px_0_#111]'

const hoverLift = 'hover:-translate-y-0.5'

const variants: Record<Variant, string> = {
  primary: `bg-[#e2462f] ${hoverLift} hover:bg-[#f15b43]`,
  ghost: `bg-[#fbf9f2] ${hoverLift} hover:bg-[#e2462f]`,
  outline: `bg-[#f1eee3] ${hoverLift} hover:bg-[#fbf9f2]`,
}

export function Button({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  target,
  rel,
  type = 'button',
  ariaLabel,
  dataCursor,
}: Props) {
  const cls = `${chipBase} ${variants[variant]} ${className}`
  const anchorRef = useRef<HTMLAnchorElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const animationRef = useRef<{ revert: () => void } | null>(null)
  const reduced = usePrefersReducedMotion()

  const spring = () => {
    if (reduced || !window.matchMedia('(hover: hover)').matches) return
    void import('animejs')
      .then(({ animate }) => {
        const target = anchorRef.current ?? buttonRef.current
        if (!target) return
        animationRef.current?.revert()
        animationRef.current = animate(target, {
          scale: [1, 1.04, 1],
          duration: 420,
          ease: 'outElastic(1, .7)',
        })
      })
      .catch(() => {})
  }

  useEffect(
    () => () => {
      animationRef.current?.revert()
    },
    []
  )

  const inner = (
    <>
      <span className="relative z-10 flex items-center gap-1 sm:gap-2">{children}</span>
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#ffd6c9]/70 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        className={cls}
        onClick={onClick}
        onPointerEnter={spring}
        ref={anchorRef}
        data-cursor={dataCursor}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cls}
      onPointerEnter={spring}
      ref={buttonRef}
      data-cursor={dataCursor}
    >
      {inner}
    </button>
  )
}
