/**
 * Github — live public repository feed with an offline fallback.
 *
 * Conveys: the work is ongoing. Fetches the GitHub REST API at runtime,
 * caches the response for six hours and falls back to a bundled snapshot
 * when offline or rate-limited.
 */

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile, repoFallback } from '@/data/site'
import type { GitHubRepo } from '@/data/site'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { Section } from './ui/Section'
import { Reveal } from './ui/Reveal'
import { ShowMore } from './ui/ShowMore'
import {
  ArrowUpRightIcon,
  ForkIcon,
  GithubIcon,
  StarIcon,
} from './ui/icons'

const INITIAL_VISIBLE = 6
const CACHE_KEY = 'srikar:gh-repos:v1'
const CACHE_TTL = 6 * 60 * 60 * 1000
const FETCH_TIMEOUT = 8000

/** One small hard offset for every surface in this section. */
const hardShadow = { boxShadow: '2px 2px 0 #111' } as const

/** API `2026-11-19T17:24:33Z` and snapshot `2026-11-19` → `19 Nov 2026`. */
function formatUpdated(value: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!parts) return ''
  const [, year, month, day] = parts
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

type Source = 'live' | 'cached' | 'snapshot'

export function Github() {
  const [repos, setRepos] = useState<GitHubRepo[]>(repoFallback)
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<Source>('snapshot')
  const [showAll, setShowAll] = useState(false)
  const isWide = useMediaQuery('(min-width: 1024px)')
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let cancelled = false

    // Reuse a recent snapshot so repeat visits don't hit the unauthenticated
    // GitHub rate limit (or flash a 403 in the console behind the fallback).
    try {
      const raw = localStorage.getItem(CACHE_KEY)
      if (raw) {
        const cached = JSON.parse(raw) as { at?: number; repos?: GitHubRepo[] }
        if (
          Array.isArray(cached.repos) &&
          cached.repos.length &&
          typeof cached.at === 'number' &&
          Date.now() - cached.at < CACHE_TTL
        ) {
          setRepos(cached.repos)
          setSource('cached')
          setLoading(false)
          return
        }
      }
    } catch {
      /* storage unavailable */
    }

    // Abort a stalled request so the bundled snapshot appears promptly.
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT)

    const load = async () => {
      try {
        const res = await fetch(
          'https://api.github.com/users/chavansrikar/repos?per_page=100&sort=updated',
          {
            headers: { Accept: 'application/vnd.github+json' },
            signal: controller.signal,
          }
        )
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        // The REST API uses stargazers_count / forks_count; normalize to the
        // shape the UI and the bundled fallback both speak.
        type ApiRepo = {
          name: string
          description: string | null
          language: string | null
          stargazers_count: number
          forks_count: number
          html_url: string
          updated_at: string
          homepage: string | null
        }
        const data = (await res.json()) as ApiRepo[]
        if (!cancelled && Array.isArray(data) && data.length) {
          const snapshot = new Map(repoFallback.map((r) => [r.name, r]))
          const mapped = data.map((r) => ({
            name: r.name,
            description: r.description ?? snapshot.get(r.name)?.description ?? '',
            language: r.language ?? 'None',
            stars: r.stargazers_count ?? 0,
            forks: r.forks_count ?? 0,
            html_url: r.html_url,
            updated_at: r.updated_at,
            homepage: r.homepage ?? snapshot.get(r.name)?.homepage ?? null,
          }))
          setRepos(mapped)
          setSource('live')
          try {
            localStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ at: Date.now(), repos: mapped })
            )
          } catch {
            /* storage unavailable */
          }
        }
      } catch {
        // Keep the bundled snapshot if the network is unavailable or aborted.
        if (!cancelled) setSource('snapshot')
      } finally {
        window.clearTimeout(timeout)
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [])

  const totalStars = repos.reduce((s, r) => s + (r.stars ?? 0), 0)
  const capped = repos.slice(0, 12)
  const visible = isWide || showAll ? capped : capped.slice(0, INITIAL_VISIBLE)
  const remaining = capped.length - visible.length

  return (
    <Section
      id="github"
      feature="github"
      index="11"
      eyebrow="Open source"
      title={
        <>
          The <span className="accent-underline">public record</span>, straight from the API.
        </>
      }
      description={`${repos.length} public repositories and ${totalStars} stars. Fetched live from the GitHub API, with a cached snapshot as fallback.`}
    >
      <Reveal>
        <div className="mb-[var(--space-6)] flex flex-wrap items-center gap-[var(--space-3)]">
          <span
            role="status"
            style={hardShadow}
            className={`inline-flex min-h-11 items-center gap-2 border-2 border-[#111] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111] ${
              source === 'live' ? 'bg-[#e2462f]' : 'bg-[#fbf9f2]'
            }`}
          >
            <span
              aria-hidden
              className={`h-2 w-2 shrink-0 rounded-full ${
                source === 'live'
                  ? 'bg-[#111]'
                  : source === 'cached'
                    ? 'bg-[#e2462f]'
                    : 'bg-[#666]'
              }`}
            />
            {loading
              ? 'Syncing'
              : source === 'live'
                ? 'Live API'
                : source === 'cached'
                  ? 'Cached snapshot'
                  : 'Bundled snapshot'}
          </span>

          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer noopener"
            style={hardShadow}
            className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111] transition-transform hover:-translate-y-0.5 hover:bg-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            Open @chavansrikar
            <ArrowUpRightIcon className="h-3 w-3" />
          </a>
        </div>
      </Reveal>

      {/* One comfortable column on phones; three airy columns on desktop. */}
      <div className="grid grid-cols-1 gap-[var(--space-4)] lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <RepoSkeleton key={i} />)
            : visible.map((repo, i) => {
                const updated = formatUpdated(repo.updated_at)
                return (
                  <motion.div
                    key={repo.name}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={
                      reduced ? { duration: 0 } : { delay: i * 0.03, duration: 0.35 }
                    }
                    data-cursor="REPO"
                    style={hardShadow}
                    className="group flex min-h-[var(--space-12)] flex-col gap-[var(--space-2)] border-2 border-[#111] bg-[#fbf9f2] p-[var(--space-3)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f] sm:p-[var(--space-4)]"
                  >
                    {/* 1. repo name (GitHub) + optional live demo link */}
                    <div className="flex items-start gap-[var(--space-2)]">
                      <h3 className="min-w-0 break-words font-mono text-[12.5px] font-bold leading-snug text-[#111]">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={`Open ${repo.name} on GitHub`}
                          className="inline-flex min-h-11 min-w-11 items-center underline decoration-transparent underline-offset-2 transition-colors hover:decoration-[#e2462f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2462f]"
                        >
                          {repo.name}
                        </a>
                      </h3>
                      {repo.homepage &&
                        repo.homepage.startsWith('https://') &&
                        !/wikipedia\.org|github\.com\//.test(repo.homepage) && (
                        <a
                          href={repo.homepage}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={`Open live demo for ${repo.name}`}
                          className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-1 border-2 border-[#111] bg-[#e2462f] px-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
                        >
                          Live
                          <ArrowUpRightIcon className="h-2.5 w-2.5" aria-hidden />
                        </a>
                      )}
                    </div>

                    {/* 2. short description */}
                    <p className="text-[12.5px] leading-relaxed text-[#333]">
                      {repo.description || 'No description yet'}
                    </p>

                    {/* 3. language / stars / forks / friendly date */}
                    <div className="flex flex-wrap items-center gap-x-[var(--space-3)] gap-y-[var(--space-1)] font-mono text-[10px] text-[#444]">
                      {repo.language && repo.language !== 'None' && (
                        <span className="inline-flex items-center gap-[var(--space-1)]">
                          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#111]" />
                          {repo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-[var(--space-1)]">
                        <StarIcon className="h-3 w-3" />
                        {repo.stars}
                      </span>
                      <span className="inline-flex items-center gap-[var(--space-1)]">
                        <ForkIcon className="h-3 w-3" />
                        {repo.forks}
                      </span>
                      {updated && <span className="ml-auto whitespace-nowrap">{updated}</span>}
                    </div>
                  </motion.div>
                )
              })}
        </AnimatePresence>
      </div>

      {remaining > 0 && (
        <ShowMore remaining={remaining} label="repos" onClick={() => setShowAll(true)} />
      )}

      <Reveal delay={0.15}>
        <div
          style={hardShadow}
          className="mt-[var(--space-8)] max-w-full border-2 border-[#111] bg-[#fbf9f2] p-[var(--space-3)] sm:p-[var(--space-4)]"
        >
          <pre
            className="ascii font-mono text-[9px] sm:text-[10px] lg:text-[11px]"
            style={{ lineHeight: 1.55 }}
          >
            {'$ gh repo list chavansrikar --limit 6'}
          </pre>
          <div
            className="font-mono text-[9px] font-bold text-[#0b0b0b] sm:text-[10px] lg:text-[11px]"
            style={{ lineHeight: 1.55 }}
          >
            {repos.slice(0, 6).map((r) => (
              <div key={r.name} className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 whitespace-pre-wrap break-all">{`  ${r.name}`}</span>
                <span className="shrink-0 whitespace-pre">{`★${r.stars}  ${r.language ?? '-'}`}</span>
              </div>
            ))}
          </div>
          <pre
            className="ascii font-mono text-[9px] sm:text-[10px] lg:text-[11px]"
            style={{ lineHeight: 1.55 }}
          >
            {[
              '$ gh api user --jq .followers',
              '  21',
              '$ gh api user --jq .public_repos',
              `  ${repos.length}`,
            ].join('\n')}
          </pre>
        </div>
      </Reveal>
    </Section>
  )
}

function RepoSkeleton() {
  return (
    <div
      style={hardShadow}
      className="flex min-h-[var(--space-12)] flex-col gap-[var(--space-2)] border-2 border-[#111] bg-[#fbf9f2] p-[var(--space-3)] sm:p-[var(--space-4)]"
    >
      <div className="h-3 w-2/3 animate-pulse bg-[#111]/20" />
      <div className="h-2.5 w-full animate-pulse bg-[#111]/15" />
      <div className="h-2.5 w-4/5 animate-pulse bg-[#111]/15" />
      <div className="mt-[var(--space-1)] flex gap-[var(--space-3)]">
        <div className="h-2 w-14 animate-pulse bg-[#111]/15" />
        <div className="h-2 w-8 animate-pulse bg-[#111]/15" />
      </div>
    </div>
  )
}
