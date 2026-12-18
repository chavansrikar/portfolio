/**
 * Contact — email, socials and a short message form.
 *
 * Conveys: an open invitation, not a gate. Copy-email, direct social links
 * and a validated form whose errors are announced and whose submit opens
 * the visitor's mail client. The accent phrase glitches in RGB on
 * hover/focus of the section header.
 */

import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { profile } from '@/data/site'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { Magnetic } from './ui/Magnetic'
import { GlitchText } from './ui/GlitchText'
import {
  CheckIcon,
  CopyIcon,
  GithubIcon,
  HuggingFaceIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  SendIcon,
  SparklesIcon,
} from './ui/icons'

type Status = 'idle' | 'sending' | 'opening'

const SOCIALS = [
  {
    name: 'GitHub',
    href: profile.links.github,
    icon: GithubIcon,
  },
  {
    name: 'LinkedIn',
    href: profile.links.linkedin,
    icon: LinkedinIcon,
  },
  {
    name: 'Instagram',
    href: profile.links.instagram,
    icon: InstagramIcon,
  },
  {
    name: 'Hugging Face',
    href: profile.links.huggingface,
    icon: HuggingFaceIcon,
  },
]

/* ------------------------------------------------------------------
   One surface primitive for every box in this section: 2px ink edge,
   2px hard offset, 4px radius, cream fill. The shadow is written inline
   because an unlayered global rule widens arbitrary `shadow-[...]` classes
   on divs and links to the site's 4px card shadow.
   ------------------------------------------------------------------ */
const BOX = 'rounded border-2 border-[#111] bg-[#fbf9f2]'
const BOX_STYLE = { boxShadow: '2px 2px 0 #111' } as const
const PANEL = `${BOX} p-4 sm:p-5`
const GAP = 'gap-4 sm:gap-5'
const LABEL = 'font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#555]'
const FOCUS =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]'
const ACCENT = 'underline decoration-[#e2462f] decoration-2 underline-offset-4'

const FIELD = `${BOX} w-full px-4 py-3.5 font-mono text-base text-[#111] placeholder:text-[#555] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#e2462f] sm:text-sm`
const ACTION = `${BOX} inline-flex min-h-11 items-center justify-center gap-2 px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#111] transition-colors hover:bg-[#f1eee3] ${FOCUS} sm:text-xs`

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'mailto'>('idle')
  const copied = copyStatus === 'copied'
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (status !== 'opening') return
    const t = setTimeout(() => setStatus('idle'), 6000)
    return () => clearTimeout(t)
  }, [status])

  useEffect(() => {
    if (copyStatus === 'idle') return
    const t = setTimeout(() => setCopyStatus('idle'), 2200)
    return () => clearTimeout(t)
  }, [copyStatus])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email required'
    if (form.message.trim().length < 10) e.message = 'Tell me a little more (10+ chars)'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setStatus('sending')

    // Open the user's mail client with the composed message.
    const subject = encodeURIComponent(`Hello ${form.name} — via portfolio`)
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`

    setTimeout(() => {
      setStatus('opening')
      setForm({ name: '', email: '', message: '' })
    }, 900)
  }

  const copyEmail = async () => {
    const fallback = () => {
      window.location.href = profile.links.email
      setCopyStatus('mailto')
    }
    if (!navigator.clipboard?.writeText) {
      fallback()
      return
    }
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('copied')
    } catch {
      fallback()
    }
  }

  return (
    <Section
      id="contact"
      feature="contact"
      index="12"
      eyebrow="Contact"
      title={
        <>
          Got a problem worth solving?{' '}
          <span className="accent-underline">
            <GlitchText text="Let's build it." />
          </span>
        </>
      }
      description="Open to collaborations on AI-native systems, computer vision, audio software and hardware-adjacent experiments — anything that needs a careful engineer and a working solution."
    >
      {/* MotionConfig keeps every reveal and status transition calm when the
          visitor prefers reduced motion, without changing the resting layout. */}
      <MotionConfig reducedMotion="user">
        <div
          className={`grid grid-cols-1 ${GAP} lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}
        >
          {/* Left — direct line and the short note */}
          <Reveal>
            <div className={`flex h-full flex-col ${GAP}`}>
              <div className={PANEL} style={BOX_STYLE}>
                <p className={LABEL}>Direct line</p>

                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={`Copy email address ${profile.email}, or open your mail app`}
                  className={`${BOX} group mt-4 flex min-h-11 w-full items-center justify-between gap-2 p-3 text-left transition-colors hover:bg-[#f1eee3] sm:gap-3 sm:p-4 ${FOCUS}`}
                  style={BOX_STYLE}
                >
                  <span className="min-w-0 break-all font-display text-[clamp(0.8rem,4.1vw,1.125rem)] font-bold leading-tight tracking-tight text-[#111] sm:text-xl">
                    {profile.email}
                  </span>
                  <span
                    className="grid min-h-9 min-w-9 shrink-0 place-items-center rounded border-2 border-[#111] bg-[#f1eee3] text-[#111] transition-colors group-hover:bg-[#e2462f] sm:min-h-10 sm:min-w-10"
                    style={BOX_STYLE}
                  >
                    {copied ? (
                      <CheckIcon className="h-4 w-4" />
                    ) : (
                      <CopyIcon className="h-4 w-4" />
                    )}
                  </span>
                </button>

                <AnimatePresence>
                  {copyStatus !== 'idle' && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`mt-3 font-mono text-[10px] font-bold text-[#111] ${ACCENT}`}
                    >
                      {copied
                        ? '✓ Copied to clipboard'
                        : '↗ Clipboard unavailable — opening mail app'}
                    </motion.p>
                  )}
                </AnimatePresence>
                {/* Mirror Section.tsx: announce both outcomes to screen readers. */}
                <span className="sr-only" aria-live="polite">
                  {copied
                    ? `Email address ${profile.email} copied to clipboard`
                    : copyStatus === 'mailto'
                      ? 'Clipboard unavailable — opening your mail app'
                      : ''}
                </span>
              </div>

              {/* Terminal note — compact, with a readable line box */}
              <div className={PANEL} style={BOX_STYLE}>
                <pre
                  className="ascii overflow-x-auto text-[10px] text-[#111] sm:text-[11px]"
                  style={{ lineHeight: 1.45 }}
                >
                  {[
                    '  ┌────────────────────────────┐',
                    '  │  got a problem worth       │',
                    '  │  solving? let\'s build it.  │',
                    '  │  and i\'ll show you it\'s    │',
                    '  │  possible.                 │',
                    '  └────────────────────────────┘',
                  ].join('\n')}
                </pre>
                <div className="mt-4 flex items-start gap-2 font-mono text-[10px] leading-relaxed text-[#555]">
                  <SparklesIcon className="mt-px h-3.5 w-3.5 shrink-0 text-[#111]" />
                  <span>
                    Based in {profile.location} · {profile.company}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right — the compose panel */}
          <Reveal delay={0.1}>
            <form
              data-annotate="contact-form"
              onSubmit={submit}
              noValidate
              className={`${PANEL} h-full`}
              style={BOX_STYLE}
            >
              <div
                className={`${BOX} flex flex-wrap items-center gap-3 p-3 sm:p-4`}
                style={BOX_STYLE}
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#e2462f]" />
                <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="font-mono text-[11px] font-bold text-[#111]">
                  new-message.sh
                </span>
              </div>

              <div className={`mt-5 flex flex-col ${GAP}`}>
                <div>
                  <label htmlFor="name" className={`mb-2 block ${LABEL}`}>
                    Your name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ada Lovelace"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className={FIELD}
                    style={BOX_STYLE}
                  />
                  {errors.name && (
                    <p id="name-error" role="alert" className={`mt-2 font-mono text-[10px] font-bold text-[#111] ${ACCENT}`}>
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className={`mb-2 block ${LABEL}`}>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={FIELD}
                    style={BOX_STYLE}
                  />
                  {errors.email && (
                    <p id="email-error" role="alert" className={`mt-2 font-mono text-[10px] font-bold text-[#111] ${ACCENT}`}>
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className={`mb-2 block ${LABEL}`}>
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell me about the idea, the deadline and the data you have…"
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    className={`${FIELD} resize-none`}
                    style={BOX_STYLE}
                  />
                  {errors.message && (
                    <p id="message-error" role="alert" className={`mt-2 font-mono text-[10px] font-bold text-[#111] ${ACCENT}`}>
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className={`flex flex-col ${GAP} sm:flex-row sm:flex-wrap sm:items-center`}>
                  <Magnetic strength={0.25} className="w-full sm:w-auto">
                    <button
                      type="submit"
                      className={`${ACTION} w-full sm:w-auto`}
                      style={BOX_STYLE}
                    >
                      {status === 'sending' ? (
                        <>
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#111]/30 border-t-[#111]" />
                          <span className={ACCENT}>Sending…</span>
                        </>
                      ) : status === 'opening' ? (
                        <>
                          <MailIcon className="h-4 w-4" />
                          <span className={ACCENT}>Opening your mail app…</span>
                        </>
                      ) : (
                        <>
                          <SendIcon className="h-4 w-4" />
                          <span className={ACCENT}>Send message</span>
                        </>
                      )}
                    </button>
                  </Magnetic>

                  <a
                    href={`mailto:${profile.email}`}
                    className={`${ACTION} w-full sm:w-auto`}
                    style={BOX_STYLE}
                  >
                    <MailIcon className="h-4 w-4" />
                    Open mail app
                  </a>
                </div>

                <AnimatePresence>
                  {status === 'opening' && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="status"
                    >
                      <div className={`${BOX} flex items-start gap-3 p-4`} style={BOX_STYLE}>
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#111]" />
                        <p className="text-[12.5px] leading-relaxed text-[#111]">
                          Your mail client should have opened. If not, email me directly at{' '}
                          <a
                            href={`mailto:${profile.email}`}
                            className={`font-semibold ${ACCENT}`}
                          >
                            {profile.email}
                          </a>
                          .
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </Reveal>
        </div>

        {/* Find me online — full-width row so four cards stay roomy on desktop */}
        <Reveal delay={0.16}>
          <div className="mt-4 sm:mt-5">
            <p className={`mb-3 ${LABEL}`}>Find me online</p>
            <div className={`grid grid-cols-2 ${GAP} lg:grid-cols-4`}>
              {SOCIALS.map((s, i) => {
                const Icon = s.icon
                return (
                  <motion.a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06, duration: 0.45 }}
                    whileHover={{ y: -2 }}
                    className={`${PANEL} group flex h-full flex-col gap-3 transition-colors hover:bg-[#f1eee3] ${FOCUS}`}
                    style={BOX_STYLE}
                  >
                    <span
                      className="grid min-h-10 min-w-10 shrink-0 place-items-center rounded border-2 border-[#111] bg-[#f1eee3] text-[#111] transition-colors group-hover:bg-[#e2462f]"
                      style={BOX_STYLE}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words font-mono text-[11px] font-bold text-[#111]">
                        {s.name}
                      </span>
                      <span className="block break-words font-mono text-[10px] text-[#555]">
                        /{profile.handle}
                      </span>
                    </span>
                  </motion.a>
                )
              })}
            </div>
          </div>
        </Reveal>
      </MotionConfig>
    </Section>
  )
}
