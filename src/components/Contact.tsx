import { useEffect, useRef, useState } from 'react'
import { profile, socials } from '@/data/site'
import { ArrowUpRightIcon, CheckIcon, CopyIcon, MailIcon } from './Icons'

type CopyState = 'idle' | 'copied' | 'error'

const statusCopy: Record<CopyState, string> = {
  idle: 'Copy puts my email address on your clipboard.',
  copied: 'Email address copied to clipboard.',
  error: 'Could not copy automatically — please use the email link instead.',
}

export function Contact() {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const resetTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    }
  }, [])

  async function copyEmail() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email)
      } else {
        const field = document.createElement('textarea')
        field.value = profile.email
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        const copied = document.execCommand('copy')
        field.remove()
        if (!copied) throw new Error('Copy command failed')
      }
      setCopyState('copied')
    } catch {
      setCopyState('error')
    }

    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyState('idle'), 2800)
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <header className="section-head">
          <p className="section-head__kicker">05 · Contact</p>
          <h2 id="contact-title" className="section-head__title">
            Have a problem worth solving?
          </h2>
          <p className="section-head__text">
            Tell me what you want to build or fix. Email is the fastest way to reach me — no forms,
            no middlemen.
          </p>
        </header>

        <div className="contact__grid">
          <div className="contact__card contact__card--email">
            <p className="contact__label">Email me directly</p>
            <a className="contact__email" href={profile.links.email}>
              {profile.email}
            </a>
            <p className="contact__hint">
              This goes straight to my inbox. I read every message myself.
            </p>

            <div className="contact__actions">
              <button type="button" className="btn btn--primary" onClick={copyEmail}>
                {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
                {copyState === 'copied' ? 'Copied!' : 'Copy email address'}
              </button>
              <a className="btn btn--outline-light" href={profile.links.email}>
                <MailIcon />
                Open in email app
              </a>
            </div>

            <p className="contact__status" role="status" aria-live="polite">
              {statusCopy[copyState]}
            </p>
          </div>

          <aside className="contact__card contact__card--side" aria-label="What to include and social links">
            <div className="contact__block">
              <h3 className="contact__subtitle">What to include</h3>
              <p className="contact__text">
                A sentence about your idea, who it is for and when you would like it ready.
                That&apos;s enough to start the conversation.
              </p>
              <p className="contact__meta">
                {profile.availability} · {profile.location}
              </p>
            </div>

            <div className="contact__block">
              <h3 className="contact__subtitle">Find me elsewhere</h3>
              <ul className="socials-list">
                {socials.map((social) => (
                  <li key={social.name}>
                    <a href={social.href} target="_blank" rel="noopener noreferrer">
                      <span className="socials-list__name">{social.name}</span>
                      <span className="socials-list__handle">{social.handle}</span>
                      <ArrowUpRightIcon className="socials-list__icon" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
