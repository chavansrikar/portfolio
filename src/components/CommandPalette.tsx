/**
 * CommandPalette — Cmd/Ctrl+K quick navigation.
 *
 * Conveys: keyboard-first craft without the clutter. Opens on a calm grid of
 * section jumps; typing searches links, builds and contact actions. Traps
 * focus inside the dialog and closes on Escape, Ctrl/Cmd+K or a backdrop click.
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
import { ArrowUpRightIcon, CloseIcon, CopyIcon, SearchIcon } from './ui/icons'

type CommandKind = 'section' | 'link' | 'build' | 'action'

type Command = {
  id: string
  label: string
  group: string
  kind: CommandKind
  external: boolean
  keywords: string
  run: () => void
}

type Props = {
  open: boolean
  onOpen: () => void
  onClose: () => void
}

const GROUP_LABEL: Record<CommandKind, string> = {
  section: 'Sections',
  link: 'Links',
  build: 'Recent builds',
  action: 'Actions',
}

const GROUP_ORDER: CommandKind[] = ['section', 'link', 'build', 'action']

/** ids need to be valid IDREFs for aria-activedescendant. */
const optionId = (id: string) => `command-option-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`

/** Cmd/Ctrl+K quick jump: simple section grid first, search across everything else. */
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
      group: 'Sections',
      kind: 'section',
      external: false,
      keywords: `${link.id} ${link.label} section navigate`,
      run: go(link.id),
    }))

    const links: Command[] = [
      { label: 'GitHub profile', url: profile.links.github, keywords: 'github code repos source' },
      { label: 'LinkedIn', url: profile.links.linkedin, keywords: 'linkedin network profile' },
      { label: 'Hugging Face', url: profile.links.huggingface, keywords: 'huggingface models spaces demos' },
      { label: 'ATLAS Earth — live app', url: nasaAward.live, keywords: 'nasa nasa earth globe award atlas' },
      { label: 'pdflo — PDFNest', url: 'https://sheaf.aimldashers.design/', keywords: 'pdflo pdf pdfnest sheaf pdf tools nest open source' },
      { label: 'ShopLaunch', url: 'https://shoplaunch-in.vercel.app', keywords: 'shop stores platform local business' },
      { label: 'DocNudge', url: 'https://docnudge-beta.vercel.app', keywords: 'saas documents bookkeepers reminders' },
      { label: 'AIML Dashers', url: 'https://aimldashers.design', keywords: 'studio community products' },
    ].map((l) => ({
      id: `link-${l.label}`,
      label: l.label,
      group: 'Links',
      kind: 'link',
      external: true,
      keywords: l.keywords,
      run: external(l.url),
    }))

    const builds: Command[] = recentBuilds
      .filter((b) => b.live || b.repo)
      .map((b) => ({
        id: `build-${b.slug}`,
        label: b.name,
        group: 'Recent builds',
        kind: 'build',
        external: true,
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
        group: 'Actions',
        kind: 'action',
        external: false,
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

  const searching = query.trim().length > 0

  const filtered = useMemo(() => {
    if (!searching) return commands.filter((c) => c.kind === 'section')
    const q = query.trim().toLowerCase()
    return commands.filter((c) =>
      `${c.label} ${c.group} ${c.keywords}`.toLowerCase().includes(q)
    )
  }, [commands, query, searching])

  const groups = useMemo(
    () =>
      GROUP_ORDER.map((kind) => ({
        kind,
        label: GROUP_LABEL[kind],
        items: filtered.filter((c) => c.kind === kind),
      })).filter((g) => g.items.length > 0),
    [filtered]
  )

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

  // Keep the keyboard-highlighted option in view as the list scrolls.
  useEffect(() => {
    if (!open || !filtered[active]) return
    const el = document.getElementById(optionId(filtered[active].id))
    el?.scrollIntoView({ block: 'nearest' })
  }, [active, filtered, open])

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

  const optionClass = (i: number) =>
    `flex min-h-11 w-full items-center gap-2 rounded-md border-2 px-3 py-2 text-left font-display text-[14px] font-semibold normal-case tracking-normal transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] ${
      i === active
        ? 'border-[#111] bg-[#e2462f] text-[#111] shadow-[2px_2px_0_#111] hover:!border-[#111] hover:!bg-[#e2462f] hover:!shadow-[2px_2px_0_#111]'
        : 'border-transparent bg-transparent text-[#111] shadow-none hover:!border-[#111] hover:!bg-[#f1eee3] hover:!shadow-none'
    }`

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
            className="relative flex h-fit max-h-[72vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border-2 border-[#111] bg-[#fbf9f2] shadow-[8px_8px_0_#111]"
            initial={{ opacity: 0, y: reduced ? 0 : -16, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -10, scale: reduced ? 1 : 0.99 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b-2 border-[#111] px-4 py-3">
              <SearchIcon className="h-4 w-4 shrink-0 text-[#666]" />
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
                placeholder="Search sections, links and builds"
                className="min-h-11 w-full !rounded-none !border-0 !bg-transparent !font-sans !text-base !font-normal !text-[#111] !shadow-none !outline-none placeholder:text-[#888]"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#fbf9f2] text-[#111] shadow-[2px_2px_0_#111] transition-colors hover:bg-[#e2462f] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              id="command-options"
              className="no-scrollbar min-h-0 flex-1 overflow-y-auto"
              role="listbox"
              aria-label="Commands"
            >
              {!searching && (
                <>
                  <p className="px-4 pb-1 pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#666]">
                    Jump to
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 p-3 pt-1 sm:grid-cols-3">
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
                        className={`${optionClass(i)} min-h-11`}
                      >
                        <span className="truncate">{c.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {searching && filtered.length === 0 && (
                <div
                  role="option"
                  aria-selected={false}
                  aria-disabled="true"
                  className="px-4 py-10 text-center"
                >
                  <p className="font-display text-[15px] font-semibold text-[#111]">
                    No matches for “{query}”
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#666]">
                    Try a section, link or build name
                  </p>
                </div>
              )}

              {searching &&
                groups.map((g) => (
                  <div key={g.kind} className="p-2 pb-1 last:pb-2">
                    <p className="px-3 pb-1 pt-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#666]">
                      {g.label}
                    </p>
                    <div className="space-y-0.5">
                      {g.items.map((c) => {
                        const i = filtered.indexOf(c)
                        return (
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
                            className={optionClass(i)}
                          >
                            <span className="min-w-0 flex-1 truncate">{c.label}</span>
                            {c.external && (
                              <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 opacity-60" />
                            )}
                            {c.kind === 'action' && (
                              <CopyIcon className="h-3.5 w-3.5 shrink-0 opacity-60" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex items-center justify-between gap-3 border-t-2 border-[#111] bg-[#f1eee3]/60 px-4 py-2.5 font-mono text-[10px] text-[#555]">
              <span>↑↓ move · ↵ open</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
