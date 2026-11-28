import type { ReactNode } from 'react'

type Variant = 'primary' | 'ghost' | 'outline'

type Props = {
  children: ReactNode
  href?: string
  onClick?: () => void
  variant?: Variant
  className?: string
  target?: string
  rel?: string
  type?: 'button' | 'submit'
  ariaLabel?: string
  /** Text shown in the custom-cursor pill on hover. */
  dataCursor?: string
}

const base =
  'group relative inline-flex min-h-11 items-center justify-center gap-2.5 overflow-hidden rounded-md px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-300 sm:text-[12px]'

const variants: Record<Variant, string> = {
  primary:
    'border-2 border-[#111] bg-[#ffd400] text-[#111] shadow-[4px_4px_0_#111] hover:-translate-y-0.5 hover:bg-[#ffdf47] hover:shadow-[6px_6px_0_#111]',
  ghost:
    'border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[4px_4px_0_#111] hover:-translate-y-0.5 hover:bg-[#ffd400] hover:shadow-[6px_6px_0_#111]',
  outline:
    'border-2 border-[#111] bg-[#f1eee3] text-[#111] shadow-[4px_4px_0_#111] hover:-translate-y-0.5 hover:bg-[#fbf9f2] hover:shadow-[6px_6px_0_#111]',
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
  const cls = `${base} ${variants[variant]} ${className}`

  const inner = (
    <>
      <span className="relative z-10 flex items-center gap-2.5">{children}</span>
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#fff4b8]/70 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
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
      data-cursor={dataCursor}
    >
      {inner}
    </button>
  )
}
