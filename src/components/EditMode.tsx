/**
 * EditMode — owner-only inline editor opened with ?edit.
 *
 * Conveys: every feature has an intended message. Clicking a feature
 * (marked with data-annotate) shows what it should convey and lets the
 * owner edit any text in place. Drafts stay in localStorage and export as
 * JSON so they can be baked into the source.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { annotationFor } from '@/data/annotations'

/* ------------------------------------------------------------------
   Built-in edit mode — open the site with `?edit`.

   Every feature carries a `data-annotate` id. Clicking one opens a
   panel that explains what the feature is meant to convey, and clicking
   any text inside it turns that text into an inline editor.

   Changes are saved in this browser only (localStorage) and can be
   exported as JSON so they can be baked back into the source.
------------------------------------------------------------------- */

type FieldOverride = { html: string; original: string }
type Overrides = Record<string, Record<string, FieldOverride>>

const STORAGE_KEY = 'portfolio-edit-overrides-v1'
const BLOCK_SELECTOR =
  'div,p,ul,ol,li,section,article,header,footer,nav,h1,h2,h3,h4,h5,h6,table,form'
const INTERACTIVE_SELECTOR =
  'a,button,input,textarea,select,label,summary,svg,canvas,img,video,audio'
const ALLOWED_TAGS = new Set([
  'A',
  'B',
  'BR',
  'CODE',
  'EM',
  'I',
  'S',
  'SMALL',
  'SPAN',
  'STRONG',
  'SUB',
  'SUP',
  'U',
])

type CaretDocument = Document & {
  caretRangeFromPoint?: (x: number, y: number) => Range | null
  caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node } | null
}

function readOverrides(): Overrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Overrides) : {}
  } catch {
    return {}
  }
}

function writeOverrides(overrides: Overrides) {
  try {
    if (Object.keys(overrides).length === 0) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
  } catch {
    /* storage unavailable — edits stay in memory for this session */
  }
}

function countFields(overrides: Overrides): number {
  return Object.values(overrides).reduce((total, fields) => total + Object.keys(fields).length, 0)
}

/** Strip anything that could execute or break the page from stored markup. */
function sanitizeHtml(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html

  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.COMMENT_NODE) {
        child.remove()
        continue
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue

      const el = child as HTMLElement
      if (!ALLOWED_TAGS.has(el.tagName)) {
        el.replaceWith(...Array.from(el.childNodes))
        continue
      }
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase()
        if (name.startsWith('on') || name === 'style' || name === 'srcset' || name === 'src') {
          el.removeAttribute(attr.name)
        }
        if (name === 'href' && /^\s*javascript:/i.test(attr.value)) {
          el.removeAttribute('href')
        }
      }
      walk(el)
    }
  }

  walk(template.content)
  return template.innerHTML
}

function stripHtml(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html
  return (template.content.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/** Path from a feature root to a descendant, stored as child indices. */
function elementPath(root: Element, el: Element): string {
  const parts: number[] = []
  let node: Element | null = el
  while (node && node !== root) {
    const parent: Element | null = node.parentElement
    if (!parent) return ''
    parts.unshift(Array.prototype.indexOf.call(parent.children, node))
    node = parent
  }
  return node === root ? parts.join('.') : ''
}

function resolvePath(root: Element, path: string): Element | null {
  let node: Element | null = root
  for (const part of path.split('.')) {
    const index = Number(part)
    if (!Number.isInteger(index)) return null
    node = node?.children[index] ?? null
    if (!node) return null
  }
  return node
}

function applyOverrides(overrides: Overrides) {
  if (Object.keys(overrides).length === 0) return

  for (const [featureId, fields] of Object.entries(overrides)) {
    const roots = document.querySelectorAll<HTMLElement>(`[data-annotate="${featureId}"]`)
    roots.forEach((root) => {
      for (const [path, field] of Object.entries(fields)) {
        const el = resolvePath(root, path)
        if (!(el instanceof HTMLElement)) continue
        if (el.getAttribute('data-editing') === 'true') continue
        const html = sanitizeHtml(field.html)
        if (el.innerHTML !== html) el.innerHTML = html
      }
    })
  }
}

/** The deepest text-bearing element under the pointer, if it is safe to edit. */
function textElementAt(x: number, y: number): HTMLElement | null {
  const doc = document as CaretDocument
  let node: Node | null = null
  if (doc.caretRangeFromPoint) {
    node = doc.caretRangeFromPoint(x, y)?.startContainer ?? null
  } else if (doc.caretPositionFromPoint) {
    node = doc.caretPositionFromPoint(x, y)?.offsetNode ?? null
  }

  const el =
    node?.nodeType === Node.TEXT_NODE ? node.parentElement : node instanceof Element ? node : null
  if (!(el instanceof HTMLElement)) return null
  if (el.closest('[data-edit-ui], [data-edit-skip]')) return null
  if (el.matches(INTERACTIVE_SELECTOR)) return null
  if (el.querySelector(BLOCK_SELECTOR)) return null
  if (el.querySelector(INTERACTIVE_SELECTOR)) return null
  if (!el.textContent?.trim()) return null

  const root = el.closest('[data-annotate]')
  if (!root || el === root) return null
  return el
}

export function EditMode() {
  const [active, setActive] = useState(
    () =>
      typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('edit')
  )
  const [overrides, setOverrides] = useState<Overrides>(readOverrides)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  const overridesRef = useRef(overrides)
  const editingRef = useRef<HTMLElement | null>(null)
  const selectedRootRef = useRef<HTMLElement | null>(null)
  const originalsRef = useRef<Record<string, string>>({})
  const saveTimerRef = useRef<number | null>(null)
  const statusTimerRef = useRef<number | null>(null)

  useEffect(() => {
    overridesRef.current = overrides
  }, [overrides])

  /* Apply saved drafts on every visit, even when `?edit` is absent. */
  useEffect(() => {
    const apply = () => applyOverrides(overridesRef.current)
    apply()
    const early = window.setTimeout(apply, 350)
    const late = window.setTimeout(apply, 1400)
    return () => {
      window.clearTimeout(early)
      window.clearTimeout(late)
    }
  }, [])

  /* Re-apply after React re-renders (lazy sections, filters, live feeds). */
  const hasOverrides = countFields(overrides) > 0
  useEffect(() => {
    if (!hasOverrides) return
    let frame = 0
    const observer = new MutationObserver(() => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        applyOverrides(overridesRef.current)
      })
    })
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })
    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [hasOverrides])

  useEffect(() => {
    document.documentElement.classList.toggle('edit-mode', active)
    return () => document.documentElement.classList.remove('edit-mode')
  }, [active])

  const flash = useCallback((message: string) => {
    setStatus(message)
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current)
    statusTimerRef.current = window.setTimeout(() => setStatus(null), 1800)
  }, [])

  const saveEditing = useCallback((el: HTMLElement) => {
    const root = el.closest<HTMLElement>('[data-annotate]')
    const featureId = root?.getAttribute('data-annotate')
    if (!root || !featureId) return

    const path = elementPath(root, el)
    if (!path) return

    const key = `${featureId}|${path}`
    const original = originalsRef.current[key] ?? el.innerHTML
    const html = sanitizeHtml(el.innerHTML)

    setOverrides((prev) => {
      const next: Overrides = { ...prev }
      const fields = { ...(next[featureId] ?? {}) }
      if (html === sanitizeHtml(original)) delete fields[path]
      else fields[path] = { html, original }

      if (Object.keys(fields).length === 0) delete next[featureId]
      else next[featureId] = fields

      overridesRef.current = next
      writeOverrides(next)
      return next
    })
  }, [])

  const finishEditing = useCallback(() => {
    const el = editingRef.current
    if (!el) return
    saveEditing(el)
    el.removeAttribute('contenteditable')
    el.removeAttribute('data-editing')
    el.blur()
    editingRef.current = null
  }, [saveEditing])

  const startEditing = useCallback(
    (el: HTMLElement, root: HTMLElement) => {
      if (editingRef.current === el) return
      finishEditing()

      const featureId = root.getAttribute('data-annotate')
      const path = elementPath(root, el)
      if (!featureId || !path) return

      const key = `${featureId}|${path}`
      const existing = overridesRef.current[featureId]?.[path]
      originalsRef.current[key] = existing?.original ?? el.innerHTML

      el.setAttribute('contenteditable', 'true')
      el.setAttribute('data-editing', 'true')
      el.spellcheck = false
      editingRef.current = el
      el.focus()
      setSelectedId(featureId)
    },
    [finishEditing]
  )

  const selectFeature = useCallback((root: HTMLElement) => {
    const id = root.getAttribute('data-annotate')
    if (!id) return
    if (selectedRootRef.current && selectedRootRef.current !== root) {
      selectedRootRef.current.removeAttribute('data-edit-selected')
    }
    selectedRootRef.current = root
    root.setAttribute('data-edit-selected', 'true')
    setSelectedId(id)
  }, [])

  /* Clicking a feature selects it and puts the caret in the clicked text. */
  useEffect(() => {
    if (!active) return

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (!target || target.closest('[data-edit-ui]')) return

      const root = target.closest<HTMLElement>('[data-annotate]')
      if (!root) return

      event.preventDefault()
      event.stopPropagation()
      selectFeature(root)

      const textEl = textElementAt(event.clientX, event.clientY)
      if (textEl && root.contains(textEl)) startEditing(textEl, root)
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [active, selectFeature, startEditing])

  /* Save while typing, close the editor on blur, keep Enter/Esc predictable. */
  useEffect(() => {
    if (!active) return

    const onInput = (event: Event) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-editing="true"]'
      )
      if (!el) return
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
      saveTimerRef.current = window.setTimeout(() => saveEditing(el), 280)
    }

    const onFocusOut = (event: FocusEvent) => {
      const el = event.target as HTMLElement | null
      if (!el?.matches?.('[data-editing="true"]')) return
      saveEditing(el)
      el.removeAttribute('contenteditable')
      el.removeAttribute('data-editing')
      if (editingRef.current === el) editingRef.current = null
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-editing="true"]'
      )
      if (!el) return
      if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey)) {
        event.preventDefault()
        el.blur()
      }
    }

    const onPaste = (event: ClipboardEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-editing="true"]'
      )
      if (!el) return
      event.preventDefault()
      const text = event.clipboardData?.getData('text/plain') ?? ''
      document.execCommand('insertText', false, text)
    }

    document.addEventListener('input', onInput)
    document.addEventListener('focusout', onFocusOut)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('paste', onPaste)
    return () => {
      document.removeEventListener('input', onInput)
      document.removeEventListener('focusout', onFocusOut)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('paste', onPaste)
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    }
  }, [active, saveEditing])

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current)
      selectedRootRef.current?.removeAttribute('data-edit-selected')
    }
  }, [])

  const revertField = (featureId: string, path: string) => {
    const field = overridesRef.current[featureId]?.[path]
    if (!field) return

    document
      .querySelectorAll<HTMLElement>(`[data-annotate="${featureId}"]`)
      .forEach((root) => {
        const el = resolvePath(root, path)
        if (el instanceof HTMLElement) el.innerHTML = field.original
      })

    setOverrides((prev) => {
      const next: Overrides = { ...prev }
      const fields = { ...(next[featureId] ?? {}) }
      delete fields[path]
      if (Object.keys(fields).length === 0) delete next[featureId]
      else next[featureId] = fields
      overridesRef.current = next
      writeOverrides(next)
      return next
    })
    flash('Field reverted')
  }

  const revertFeature = (featureId: string) => {
    const fields = overridesRef.current[featureId]
    if (!fields) return

    document
      .querySelectorAll<HTMLElement>(`[data-annotate="${featureId}"]`)
      .forEach((root) => {
        Object.entries(fields).forEach(([path, field]) => {
          const el = resolvePath(root, path)
          if (el instanceof HTMLElement) el.innerHTML = field.original
        })
      })

    setOverrides((prev) => {
      const next: Overrides = { ...prev }
      delete next[featureId]
      overridesRef.current = next
      writeOverrides(next)
      return next
    })
    flash('Feature reverted')
  }

  const resetAll = () => {
    if (!window.confirm('Reset every text change in this browser?')) return

    document.querySelectorAll<HTMLElement>('[data-annotate]').forEach((root) => {
      const featureId = root.getAttribute('data-annotate')
      if (!featureId) return
      Object.entries(overridesRef.current[featureId] ?? {}).forEach(([path, field]) => {
        const el = resolvePath(root, path)
        if (el instanceof HTMLElement) el.innerHTML = field.original
      })
    })

    overridesRef.current = {}
    writeOverrides({})
    setOverrides({})
    flash('All changes reset')
  }

  const buildExport = () => {
    const features = Object.fromEntries(
      Object.entries(overridesRef.current).map(([id, fields]) => {
        const annotation = annotationFor(id)
        return [
          id,
          {
            title: annotation?.title ?? id,
            conveys: annotation?.conveys ?? '',
            fields: Object.fromEntries(
              Object.entries(fields).map(([path, field]) => [
                path,
                {
                  text: stripHtml(field.html),
                  html: field.html,
                  original: field.original,
                },
              ])
            ),
          },
        ]
      })
    )

    return JSON.stringify(
      {
        version: 1,
        generatedAt: new Date().toISOString(),
        features,
      },
      null,
      2
    )
  }

  const exportJson = () => {
    const data = buildExport()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `portfolio-content-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    flash('Exported JSON')
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(buildExport())
      flash('Copied JSON')
    } catch {
      flash('Copy failed — use Export')
    }
  }

  const exit = () => {
    finishEditing()
    selectedRootRef.current?.removeAttribute('data-edit-selected')
    selectedRootRef.current = null
    setSelectedId(null)
    setActive(false)

    const url = new URL(window.location.href)
    url.searchParams.delete('edit')
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  }

  const closePanel = () => {
    finishEditing()
    selectedRootRef.current?.removeAttribute('data-edit-selected')
    selectedRootRef.current = null
    setSelectedId(null)
  }

  if (!active) return null

  const total = countFields(overrides)
  const selectedAnnotation = selectedId ? annotationFor(selectedId) : undefined
  const selectedFields = selectedId ? (overrides[selectedId] ?? {}) : {}
  const selectedCount = Object.keys(selectedFields).length

  return (
    <>
      <div
        data-edit-ui
        className="fixed bottom-4 left-1/2 z-[210] w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 border-2 border-[#111] bg-[#fbf9f2] px-3 py-2 text-[#111] shadow-[4px_4px_0_#111] sm:px-4"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-1.5 border-2 border-[#111] bg-[#e2462f] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#111]" aria-hidden />
            Edit mode
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#444]">
            {total} {total === 1 ? 'change' : 'changes'}
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[#555] sm:inline">
            Click any text to edit · Enter saves · Esc cancels
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={exportJson}
              disabled={total === 0}
              className="min-h-8 border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-[#e2462f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={copyJson}
              disabled={total === 0}
              className="min-h-8 border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-[#e2462f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Copy
            </button>
            <button
              type="button"
              onClick={resetAll}
              disabled={total === 0}
              className="min-h-8 border-2 border-[#111] bg-[#f1eee3] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors hover:bg-[#e2462f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={exit}
              className="min-h-8 border-2 border-[#111] bg-[#111] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#f6f3e7] transition-colors hover:bg-[#bf3620]"
            >
              Exit
            </button>
          </div>
        </div>
        {status && (
          <p
            aria-live="polite"
            className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#942513]"
          >
            {status}
          </p>
        )}
      </div>

      {selectedId && selectedAnnotation && (
        <aside
          data-edit-ui
          aria-label={`Notes for ${selectedAnnotation.title}`}
          className="fixed inset-x-3 bottom-28 z-[205] max-h-[48vh] overflow-auto border-2 border-[#111] bg-[#fbf9f2] p-4 text-[#111] shadow-[5px_5px_0_#111] sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-24 sm:max-h-[calc(100vh-12rem)] sm:w-[22rem]"
        >
          <div className="flex items-start gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#942513]">
                Feature note
              </p>
              <h2 className="mt-1 font-display text-lg font-black leading-tight tracking-tight">
                {selectedAnnotation.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close feature notes"
              className="ml-auto grid h-8 w-8 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3] font-mono text-sm font-bold hover:bg-[#e2462f]"
            >
              ×
            </button>
          </div>

          <div className="mt-3 border-t-2 border-[#111] pt-3">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#555]">
              What this conveys
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#222]">
              {selectedAnnotation.conveys}
            </p>
          </div>

          <p className="mt-3 border-2 border-dashed border-[#111]/40 bg-[#f1eee3] px-2 py-1.5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-[#444]">
            Click any text inside the highlighted feature to edit it inline. Changes stay in this
            browser until you reset or export them.
          </p>

          {selectedCount > 0 && (
            <div className="mt-3">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#555]">
                Edited in this feature · {selectedCount}
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {Object.entries(selectedFields).map(([path, field]) => (
                  <li
                    key={path}
                    className="flex items-start gap-2 border-2 border-[#111] bg-white/70 px-2 py-1.5"
                  >
                    <p className="min-w-0 flex-1 truncate font-mono text-[10px] leading-snug text-[#222]">
                      {stripHtml(field.html) || '(empty)'}
                    </p>
                    <button
                      type="button"
                      onClick={() => revertField(selectedId, path)}
                      className="shrink-0 border-b border-[#111] font-mono text-[9px] font-bold uppercase tracking-[0.1em] hover:text-[#942513]"
                    >
                      Revert
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => revertFeature(selectedId)}
              disabled={selectedCount === 0}
              className="min-h-9 border-2 border-[#111] bg-[#f1eee3] px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] hover:bg-[#e2462f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Revert feature
            </button>
            <button
              type="button"
              onClick={closePanel}
              className="ml-auto min-h-9 border-2 border-[#111] bg-[#111] px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#f6f3e7] hover:bg-[#bf3620]"
            >
              Done
            </button>
          </div>
        </aside>
      )}
    </>
  )
}
