import { describe, expect, it } from 'vitest'
import {
  award,
  facts,
  journey,
  moreProjects,
  navLinks,
  principles,
  profile,
  projects,
  services,
  socials,
  stats,
  toolbox,
} from './site'

const isWebUrl = (value: string) => /^https:\/\/\S+$/.test(value)

describe('portfolio content invariants', () => {
  it('uses unique project slugs and visual kinds', () => {
    const slugs = projects.map((project) => project.slug)
    expect(new Set(slugs).size).toBe(slugs.length)

    const visuals = projects.map((project) => project.visual)
    expect(projects).toHaveLength(5)
    expect(new Set(visuals)).toEqual(new Set(['atlas', 'foil', 'sheaf', 'clinic', 'shoplaunch']))
  })

  it('features a live Rust project backed by a Rust repository', () => {
    const foil = projects.find((project) => project.slug === 'foilsim-rs')
    expect(foil, 'FoilSim-RS flagship project').toBeDefined()
    expect(foil!.tags).toContain('Rust')
    expect(foil!.live).toBe('https://chavansrikar.github.io/foilsim-rs/')
    expect(foil!.repo).toBe('https://github.com/chavansrikar/foilsim-rs')
    const code = toolbox.find((group) => group.label === 'Code')
    expect(code?.items).toContain('Rust')
    const web = toolbox.find((group) => group.label === 'Web & apps')
    expect(web?.items).toContain('WebAssembly')
  })

  it('gives every flagship project a live link, description and result', () => {
    for (const project of projects) {
      expect(isWebUrl(project.live), `${project.slug} live link`).toBe(true)
      expect(project.lead.length, `${project.slug} pitch`).toBeGreaterThan(20)
      expect(project.liveLabel.length, `${project.slug} live label`).toBeGreaterThan(0)
      expect(project.visualLabel.length, `${project.slug} visual label`).toBeGreaterThan(10)
      expect(project.result.length, `${project.slug} result`).toBeGreaterThan(0)
      expect(project.tags.length, `${project.slug} stack`).toBeGreaterThan(0)
      if (project.repo) expect(isWebUrl(project.repo), `${project.slug} repo`).toBe(true)
    }
  })

  it('keeps every external link on https and the email on mailto', () => {
    const urls = [
      ...projects.flatMap((project) => [project.live, project.repo]),
      ...moreProjects.map((project) => project.href),
      ...socials.map((social) => social.href),
      ...Object.values(profile.links),
      award.live,
      award.repo,
    ].filter((value): value is string => Boolean(value))

    const webUrls = urls.filter((url) => !url.startsWith('mailto:'))
    expect(webUrls.length).toBeGreaterThan(15)
    expect(webUrls.every(isWebUrl)).toBe(true)
    expect(profile.links.email).toBe(`mailto:${profile.email}`)
  })

  it('links navigation to real page sections in a deliberate order', () => {
    const ids = navLinks.map((link) => link.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toEqual(['work', 'about', 'recognition', 'contact'])
  })

  it('lists unique secondary projects with a plain-language summary', () => {
    expect(moreProjects.length).toBeGreaterThanOrEqual(4)
    const names = moreProjects.map((project) => project.name)
    expect(new Set(names).size).toBe(names.length)
    for (const project of moreProjects) {
      expect(isWebUrl(project.href), `${project.name} link`).toBe(true)
      expect(project.plain.length, `${project.name} summary`).toBeGreaterThan(20)
    }
  })

  it('keeps stats, services, principles, facts and toolbox complete', () => {
    expect(stats.length).toBe(4)
    for (const stat of stats) {
      expect(stat.value.length).toBeGreaterThan(0)
      expect(stat.label.length).toBeGreaterThan(0)
    }

    expect(services.length).toBe(3)
    const serviceIds = services.map((service) => service.id)
    expect(new Set(serviceIds).size).toBe(serviceIds.length)
    for (const service of services) {
      expect(['browser', 'spark', 'chart']).toContain(service.icon)
      expect(service.text.length).toBeGreaterThan(20)
    }

    expect(principles.length).toBe(3)
    expect(facts.length).toBe(4)
    expect(toolbox.length).toBeGreaterThanOrEqual(3)
    for (const group of toolbox) {
      expect(group.items.length, `${group.label} tools`).toBeGreaterThan(0)
    }
  })

  it('documents the NASA award and a complete, unique journey', () => {
    expect(award.title).toMatch(/NASA Space Apps/i)
    expect(award.certificate).toMatch(/^\/.*\.webp$/)
    expect(award.certificateSmall).toMatch(/^\/.*\.webp$/)
    expect(award.certificateAlt.length).toBeGreaterThan(20)
    expect(isWebUrl(award.live)).toBe(true)
    expect(isWebUrl(award.repo)).toBe(true)

    expect(award.event).toContain('Warangal')
    expect(journey.length).toBeGreaterThanOrEqual(3)
    const keys = journey.map((entry) => `${entry.period}::${entry.title}`)
    expect(new Set(keys).size).toBe(keys.length)
    for (const entry of journey) {
      expect(entry.detail.length, `${entry.title} detail`).toBeGreaterThan(10)
    }
  })
})
