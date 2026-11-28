import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile, repoFallback } from '@/data/site'
import type { GitHubRepo } from '@/data/site'
import { useMediaQuery } from '@/hooks/useMediaQuery'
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

type Source = 'live' | 'cached' | 'snapshot'

export function Github() {
  const [repos, setRepos] = useState<GitHubRepo[]>(repoFallback)
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<Source>('snapshot')
  const [showAll, setShowAll] = useState(false)
  const isWide = useMediaQuery('(min-width: 1024px)')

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
      index="08"
      eyebrow="Open source"
      title={
        <>
          The <span className="accent-underline">public record</span>, straight from the API.
        </>
      }
      description={`${repos.length} public repositories and ${totalStars} stars. Fetched live from the GitHub API, with a cached snapshot as fallback.`}
    >
      <Reveal>
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <span
            role="status"
            className={`inline-flex min-h-10 items-center gap-2 border-2 border-[#111] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#111] shadow-[3px_3px_0_#111] ${
              source === 'live' ? 'bg-[#ffd400]' : 'bg-[#fbf9f2]'
            }`}
          >
            <span
              aria-hidden
              className={`h-2 w-2 border-2 border-[#111] ${
                source === 'live' ? 'bg-[#111]' : source === 'cached' ? 'bg-[#ffd400]' : 'bg-[#555]'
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
            className="inline-flex min-h-11 items-center gap-2 border-2 border-[#111] bg-[#fbf9f2] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#111] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 hover:bg-[#ffd400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400]"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            Open @chavansrikar
            <ArrowUpRightIcon className="h-3 w-3" />
          </a>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <RepoSkeleton key={i} />)
            : visible.map((repo, i) => (
                <motion.a
                  key={repo.name}
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.35 }}
                  data-cursor="REPO"
                  className="group flex h-full flex-col border-2 border-[#111] bg-[#fbf9f2] shadow-[3px_3px_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400]"
                >
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    {/* 1. marker + meta */}
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center border-2 border-[#111] bg-[#f1eee3]">
                        <GithubIcon className="h-4 w-4" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#111]">
                        <span className="border-2 border-[#111] bg-[#fbf9f2] px-1.5 py-0.5">
                          repo
                        </span>
                        <span className="font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-[#444]">
                          {repo.updated_at}
                        </span>
                      </div>
                      <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-[#111]/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    {/* 2. title */}
                    <h3 className="break-words font-mono text-[12.5px] font-bold leading-snug text-[#111]">
                      {repo.name}
                    </h3>

                    {/* 3–4. short description / full text */}
                    <p className="text-[12.5px] leading-relaxed text-[#222]">
                      {repo.description || 'No description provided.'}
                    </p>

                    {/* 5. metrics */}
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-[#111] pt-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#111]">
                      {repo.language && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 border-2 border-[#111] bg-[#111]" />
                          {repo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <StarIcon className="h-3 w-3" />
                        {repo.stars}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ForkIcon className="h-3 w-3" />
                        {repo.forks}
                      </span>
                    </div>
                  </div>
                </motion.a>
              ))}
        </AnimatePresence>
      </div>

      {remaining > 0 && (
        <ShowMore remaining={remaining} label="repos" onClick={() => setShowAll(true)} />
      )}

      <Reveal delay={0.15}>
        <div className="mt-8 max-w-full overflow-x-auto border-2 border-[#111] bg-[#fbf9f2] p-4 shadow-[4px_4px_0_#111]">
          <pre className="ascii font-mono text-[10px] leading-relaxed sm:text-[11px]">
            {[
              '$ gh repo list chavansrikar --limit 6',
              ...repos.slice(0, 6).map((r) => `  ${r.name.padEnd(46)} ★${r.stars}  ${r.language ?? '-'}`),
              '$ gh api user --jq .followers',
              '  7',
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
    <div className="border-2 border-[#111] bg-[#fbf9f2] p-4 shadow-[3px_3px_0_#111]">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 shrink-0 animate-pulse border-2 border-[#111] bg-[#f1eee3]" />
        <div className="h-2.5 w-2/3 animate-pulse bg-[#111]/25" />
      </div>
      <div className="mt-3 h-3 w-2/3 animate-pulse bg-[#111]/25" />
      <div className="mt-3 h-2.5 w-full animate-pulse bg-[#111]/20" />
      <div className="mt-2 h-2.5 w-4/5 animate-pulse bg-[#111]/20" />
      <div className="mt-4 flex gap-3 border-t-2 border-[#111] pt-3">
        <div className="h-2.5 w-14 animate-pulse bg-[#111]/20" />
        <div className="h-2.5 w-8 animate-pulse bg-[#111]/20" />
      </div>
    </div>
  )
}
