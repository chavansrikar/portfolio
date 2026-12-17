import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { navLinks, profile, socials } from '@/data/site'
import { ArrowUpRightIcon, CloseIcon, MenuIcon } from './Icons'

export function Header() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return

    const root = menuRef.current
    document.body.classList.add('no-scroll')
    closeRef.current?.focus()

    const getFocusable = () =>
      Array.from(
        root?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []
      )

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      const items = getFocusable()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const desktop = window.matchMedia('(min-width: 900px)')
    const onBreakpoint = () => {
      if (desktop.matches) setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onBreakpoint)

    return () => {
      document.body.classList.remove('no-scroll')
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onBreakpoint)
      toggleRef.current?.focus()
    }
  }, [open])

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a className="brand" href="#top" aria-label="Chavan Srikar — back to top">
            <span className="brand__mark" aria-hidden="true">
              CS
            </span>
            <span className="brand__name">Chavan Srikar</span>
          </a>

          <nav className="primary-nav" aria-label="Primary">
            <ul>
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <a className="btn btn--primary btn--small header__cta" href="#contact">
            Let&apos;s talk
            <ArrowUpRightIcon />
          </a>

          <button
            ref={toggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls={open ? 'site-menu' : undefined}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
          >
            <span>Menu</span>
            <MenuIcon />
          </button>
        </div>
      </header>

      {open &&
        createPortal(
          <div
            id="site-menu"
            ref={menuRef}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
          <div className="mobile-menu__top">
            <div className="container mobile-menu__top-inner">
              <a className="brand" href="#top" onClick={close}>
                <span className="brand__mark" aria-hidden="true">
                  CS
                </span>
                <span className="brand__name">Chavan Srikar</span>
              </a>
              <button
                ref={closeRef}
                type="button"
                className="menu-toggle"
                onClick={close}
                aria-label="Close menu"
              >
                <span>Close</span>
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="container mobile-menu__body">
            <nav className="mobile-menu__nav" aria-label="Mobile">
              <ul>
                {navLinks.map((link, index) => (
                  <li key={link.id}>
                    <a href={`#${link.id}`} onClick={close}>
                      <span className="mobile-menu__num" aria-hidden="true">
                        0{index + 1}
                      </span>
                      <span className="mobile-menu__label">{link.label}</span>
                      <ArrowUpRightIcon className="mobile-menu__arrow" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mobile-menu__footer">
              <p className="mobile-menu__kicker">Say hello</p>
              <a className="mobile-menu__email" href={profile.links.email}>
                {profile.email}
              </a>
              <div className="mobile-menu__socials">
                {socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  )
}
