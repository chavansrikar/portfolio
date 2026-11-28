import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '@/data/site'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { Button } from './ui/Button'
import { Magnetic } from './ui/Magnetic'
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

const CARD = 'rounded-md border-2 border-[#111] bg-[#fbf9f2] shadow-[3px_3px_0_#111]'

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

  const field =
    'w-full rounded-md border-2 border-[#111] bg-[#fbf9f2] px-4 py-3.5 text-base text-[#111] placeholder:text-[#555] outline-none transition-colors focus:bg-[#fff4b8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400] sm:text-sm'

  const errorText = 'mt-1.5 inline-block bg-[#ffd400] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111]'

  return (
    <Section
      id="contact"
      index="09"
      eyebrow="Contact"
      title={
        <>
          Got a problem worth solving?{' '}
          <span className="box-decoration-clone bg-[#ffd400] px-1.5 py-0.5 text-[#111]">
            Let&apos;s build it.
          </span>
        </>
      }
      description="Open to collaborations on AI/CV projects, hackathons, or anything that needs a working prototype to prove it's worth building."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
        {/* Left — contact details */}
        <Reveal>
          <div className="flex h-full flex-col gap-5">
            <div className={`${CARD} relative overflow-hidden p-6`}>
              <span aria-hidden className="absolute right-0 top-0 h-1.5 w-16 bg-[#ffd400]" />
              <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#555]">
                Direct line
              </p>
              <button
                type="button"
                onClick={copyEmail}
                aria-label={`Copy email address ${profile.email}, or open your mail app`}
                className="group mt-1 flex min-h-11 w-full items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400]"
              >
                <span className="min-w-0 break-words font-display text-lg font-bold tracking-tight text-[#111] transition-colors group-hover:text-[#111] sm:text-xl">
                  {profile.email}
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#f1eee3] text-[#111] transition-colors group-hover:bg-[#ffd400]">
                  {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
                </span>
              </button>
              <AnimatePresence>
                {copyStatus !== 'idle' && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-2 inline-block bg-[#ffd400] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111]"
                  >
                    {copied ? '✓ Copied to clipboard' : '↗ Clipboard unavailable — opening mail app'}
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

            <div className={`${CARD} p-6`}>
              <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#555]">
                Find me online
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SOCIALS.map((s, i) => {
                  const Icon = s.icon
                  return (
                    <motion.a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08, duration: 0.5 }}
                      whileHover={{ scale: 1.04, y: -3 }}
                      className={`group flex items-center gap-3 px-3.5 py-3 transition-colors hover:bg-[#ffd400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400] ${CARD}`}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border-2 border-[#111] bg-[#f1eee3] text-[#111] transition-colors group-hover:bg-[#fbf9f2]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-[11px] font-bold text-[#111]">
                          {s.name}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-[#555]">
                          /{profile.handle}
                        </span>
                      </span>
                    </motion.a>
                  )
                })}
              </div>
            </div>

            {/* ASCII promo */}
            <Reveal delay={0.12}>
              <div className={`${CARD} relative overflow-hidden p-6`}>
                <pre className="ascii overflow-x-auto text-[10px] leading-relaxed text-[#111] sm:text-[11px]">
                  {[
                    '  ┌────────────────────────────┐',
                    '  │  got a problem worth       │',
                    '  │  solving? let\'s build it.  │',
                    '  │  and i\'ll show you it\'s    │',
                    '  │  possible.                 │',
                    '  └────────────────────────────┘',
                  ].join('\n')}
                </pre>
                <div className="mt-4 flex items-center gap-2 font-mono text-[10px] text-[#555]">
                  <SparklesIcon className="h-3.5 w-3.5 text-[#111]" />
                  <span>
                    Based in {profile.location} · {profile.company}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </Reveal>

        {/* Right — form */}
        <Reveal delay={0.1}>
          <form onSubmit={submit} noValidate className={`${CARD} relative h-full overflow-hidden p-6 sm:p-8`}>
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[#ffd400]" />

            <div className="mb-6 flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#111] bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#111] bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#111] bg-[#28c840]" />
              <span className="ml-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
                new-message.sh
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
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
                  className={field}
                />
                {errors.name && (
                  <p id="name-error" role="alert" className={errorText}>{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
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
                  className={field}
                />
                {errors.email && (
                  <p id="email-error" role="alert" className={errorText}>{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="message" className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#555]">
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
                  className={`${field} resize-none`}
                />
                {errors.message && (
                  <p id="message-error" role="alert" className={errorText}>{errors.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Magnetic strength={0.25}>
                  <Button type="submit" className="!px-7">
                    {status === 'sending' ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#111]/30 border-t-[#111]" />
                        Sending…
                      </>
                    ) : status === 'opening' ? (
                      <>
                        <MailIcon className="h-4 w-4" />
                        Opening your mail app…
                      </>
                    ) : (
                      <>
                        <SendIcon className="h-4 w-4" />
                        Send message
                      </>
                    )}
                  </Button>
                </Magnetic>

                <Button href={`mailto:${profile.email}`} variant="ghost">
                  <MailIcon className="h-4 w-4" />
                  Open mail app
                </Button>
              </div>

              <AnimatePresence>
                {status === 'opening' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    role="status"
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2.5 rounded-md border-2 border-[#111] bg-[#ffd400]/25 px-4 py-3">
                      <CheckIcon className="h-4 w-4 shrink-0 text-[#111]" />
                      <p className="text-[12.5px] text-[#111]">
                        Your mail client should have opened. If not, email me directly
                        at{' '}
                        <a
                          href={`mailto:${profile.email}`}
                          className="font-semibold underline underline-offset-2"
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
    </Section>
  )
}
