/**
 * ThemeToggle — Paper / Terminal switch stored in localStorage.
 *
 * Conveys: the same content in two environments; the choice is remembered
 * and applied before paint by the inline script in index.html.
 */

import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from './icons'

type Theme = 'paper' | 'terminal'

const KEY = 'portfolio-theme'

/** Compact theme switcher: Paper (default) / Terminal. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document === 'undefined') return 'paper'
    return document.documentElement.dataset.theme === 'terminal' ? 'terminal' : 'paper'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* storage unavailable */
    }
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'paper' ? 'terminal' : 'paper'))
  const next = theme === 'paper' ? 'terminal' : 'paper'

  return (
    <button
      type="button"
      data-annotate="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      aria-pressed={theme === 'terminal'}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] font-mono text-[11px] font-bold text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
    >
      {theme === 'paper' ? (
        <MoonIcon className="h-4.5 w-4.5" />
      ) : (
        <SunIcon className="h-4.5 w-4.5" />
      )}
    </button>
  )
}
