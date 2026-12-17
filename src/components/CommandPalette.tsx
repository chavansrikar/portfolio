/**
 * CommandPalette — Cmd/Ctrl+K quick navigation.
 *
 * Conveys: keyboard-first craft. Searches sections, projects, the NASA
 * case study and contact actions, traps focus inside the dialog and
 * closes on Escape or a backdrop click.
 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { navLinks, profile, recentBuilds, nasaAward } from '@/data/site'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { CloseIcon } from './ui/icons'

type Command = {
  id: string
  label: string
  group: string
  hint: string
  keywords: string
  run: () => void
}

type Props = {
  open: boolean
  onOpen: () => void
  onClose: () => void
}

/** ids need to be valid IDREFs for aria-activedescendant. */
const optionId = (id: string) => `command-option-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`

/** Cmd/Ctrl+K quick jump. Keyboard-first, touch-friendly, ASCII themed. */
export function CommandPalette({ open, onOpen, onClose }: Props) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const reduced = usePrefersReducedMotion()

  const commands = useMemo<Command[]>(() => {
    const go = (id: string) => () => {
      const el = document.getElementById(id)
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
      window.history.replaceState(null, '', `#${id}`)
      // Move keyboard focus toward the destination after the dialog closes.
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
      window.requestAnimationFrame(() => el.focus({ preventScroll: true }))
    }
    const external = (url: string) => () => {
      window.open(url, '_blank', 'noopener,noreferrer')
    }

    const sections: Command[] = navLinks.map((link) => ({
      id: `section-${link.id}`,
      label: link.label,
      group: 'Jump to section',
      hint: '#',
      keywords: `${link.id} ${link.label} section navigate`,
      run: go(link.id),
    }))

    const links: Command[] = [
      { label: 'GitHub profile', url: profile.links.github, keywords: 'github code repos source' },
      { label: 'LinkedIn', url: profile.links.linkedin, keywords: 'linkedin network profile' },
      { label: 'Hugging Face', url: profile.links.huggingface, keywords: 'huggingface models spaces demos' },
      { label: 'ATLAS Earth — live app', url: nasaAward.live, keywords: 'nasa nasa earth globe award atlas' },
      { label: 'sheaf — PDF Nest', url: 'https://sheaf.aimldashers.design/', keywords: 'pdf tools nest' },
      { label: 'ShopLaunch', url: 'https://shoplaunch-in.vercel.app', keywords: 'shop stores platform local business' },
      { label: 'DocNudge', url: 'https://docnudge-beta.vercel.app', keywords: 'saas documents bookkeepers reminders' },
      { label: 'AIML Dashers', url: 'https://aimldashers.design', keywords: 'studio community products' },
    ].map((l) => ({
      id: `link-${l.label}`,
      label: l.label,
      group: 'Open link',
      hint: '↗',
      keywords: l.keywords,
      run: external(l.url),
    }))

    const builds: Command[] = recentBuilds
      .filter((b) => b.live || b.repo)
      .map((b) => ({
        id: `build-${b.slug}`,
        label: b.name,
        group: 'Recent builds',
        hint: b.repo && !b.live ? '⌘' : '↗',
        keywords: `${b.tagline} ${b.stack.join(' ')} ${b.kind}`,
        run: external((b.live ?? b.repo)!),
      }))

    return [
      ...sections,
      ...links,
      ...builds,
      {
        id: 'action-email',
        label: 'Copy email address',
        group: 'Action',
        hint: '⧉',
        keywords: `email mail contact ${profile.email}`,
        run: async () => {
          // Optional chaining alone would short-circuit to `undefined` and
          // `.catch` would then throw when the Clipboard API is unavailable.
          try {
            if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable')
            await navigator.clipboard.writeText(profile.email)
          } catch {
            window.location.href = profile.links.email
          }
        },
      },
    ]
  }, [reduced])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter((c) =>
      `${c.label} ${c.group} ${c.keywords}`.toLowerCase().includes(q)
    )
  }, [commands, query])

  useEffect(() => setActive(0), [query, open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (open) onClose()
        else onOpen()
      }
      // This dialog sits above the skill dialog, so it owns Escape while open.
      if (e.key === 'Escape' && open) {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onOpen, onClose])

  useEffect(() => {
    if (!open) return
    returnFocus.current = document.activeElement as HTMLElement | null
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previous
      const opener = returnFocus.current
      if (opener && opener !== document.body && document.contains(opener)) {
        opener.focus?.()
        return
      }
      // The mobile drawer's quick-jump button unmounts when the drawer closes.
      const fallback =
        document.querySelector<HTMLElement>('header button[aria-label="Open menu"]') ??
        document.getElementById('nav-menu-button') ??
        document.body
      fallback.focus?.()
    }
  }, [open])

  // Tab stays inside the dialog; Shift+Tab wraps to the last control.
  useEffect(() => {
    if (!open) return
    const onTrap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !panelRef.current) return
      const panel = panelRef.current
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement as HTMLElement | null
      if (!current || !panel.contains(current)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && current === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onTrap)
    return () => document.removeEventListener('keydown', onTrap)
  }, [open])

  const run = (command: Command) => {
    onClose()
    command.run()
  }

  const onListKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
      inputRef.current?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
      inputRef.current?.focus()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[active]) run(filtered[active])
    }
  }

  const duration = reduced ? 0 : 0.2

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex justify-center px-4 pt-[12vh] sm:pt-[16vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          onClick={onClose}
          role="dialog"
          data-annotate="command-palette"
          aria-modal="true"
          aria-label="Command palette"
          data-dialog="command-palette"
        >
          <div className="absolute inset-0 bg-[#111]/45 backdrop-blur-sm" />
          <motion.div
            ref={panelRef}
            className="relative h-fit max-h-[72vh] w-full max-w-xl overflow-hidden border-2 border-[#111] bg-[#fbf9f2] shadow-[8px_8px_0_#111]"
            initial={{ opacity: 0, y: reduced ? 0 : -16, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -10, scale: reduced ? 1 : 0.99 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ASCII frame */}
            <div aria-hidden className="ascii pointer-events-none absolute inset-2 z-20 font-mono text-[10px] leading-none opacity-60">
              <span className="absolute left-0 top-0">┌</span>
              <span className="absolute right-0 top-0">┐</span>
              <span className="absolute bottom-0 left-0">└</span>
              <span className="absolute bottom-0 right-0">┘</span>
            </div>

            <div className="flex items-center gap-3 border-b-2 border-[#111] bg-[#f1eee3] px-5 py-4">
              <span aria-hidden className="ascii text-sm leading-none">&gt;</span>
              <input
                ref={inputRef}
                id="command-search"
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-options"
                aria-autocomplete="list"
                aria-activedescendant={
                  filtered[active] ? optionId(filtered[active].id) : undefined
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onListKey}
                aria-label="Search commands"
                placeholder="jump to a section or open a link"
                className="min-h-10 w-full border-2 border-[#111] bg-[#fbf9f2] px-2 font-mono text-[13px] text-[#111] outline-none placeholder:text-[#777] focus-visible:ring-2 focus-visible:ring-[#e2462f] sm:text-sm"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div id="command-options" className="no-scrollbar max-h-[52vh] overflow-y-auto p-2" role="listbox" aria-label="Commands">
              {filtered.length === 0 && (
                <div
                  role="option"
                  aria-selected={false}
                  className="px-4 py-10 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-[#444]"
                >
                  no matches for “{query}”
                </div>
              )}
              {filtered.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  id={optionId(c.id)}
                  role="option"
                  aria-selected={i === active}
                  onFocus={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onKeyDown={onListKey}
                  onClick={() => run(c)}
                  className={`flex min-h-11 w-full items-center gap-3 border-2 px-4 py-2.5 text-left transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${
                    i === active
                      ? 'border-[#111] bg-[#e2462f] text-[#111] shadow-[2px_2px_0_#111]'
                      : 'border-transparent text-[#111] hover:border-[#111] hover:bg-[#f1eee3]'
                  }`}
                >
                  <span aria-hidden className="ascii w-5 shrink-0 text-[12px] leading-none">
                    {c.hint}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-display text-[14px] font-semibold">
                      {c.label}
                    </span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#444]">
                      {c.group}
                    </span>
                  </span>
                  {i === active && (
                    <span aria-hidden className="ascii text-[10px] leading-none">↵</span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-[#111] bg-[#f1eee3] px-5 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
              <span className="ascii opacity-70">↑↓ move</span>
              <span className="ascii opacity-70">↵ open</span>
              <span className="ascii opacity-70">esc close</span>
              <span className="ml-auto hidden sm:inline">⌘K / Ctrl+K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
