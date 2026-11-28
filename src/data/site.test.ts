import { describe, expect, it } from 'vitest'
import {
  navLinks,
  projects,
  recentBuilds,
  skillCategories,
  skillDetails,
  skills,
  timeline,
} from './site'

describe('portfolio content invariants', () => {
  it('uses unique project and build slugs', () => {
    const slugs = [...projects, ...recentBuilds].map((item) => item.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('gives shipped builds a verified destination and labels the rest', () => {
    for (const build of recentBuilds) {
      expect(['Live', 'Beta', 'Building']).toContain(build.status)
      if (build.status !== 'Building') {
        expect(build.live || build.repo, `${build.slug} has a link`).toBeTruthy()
      }
    }
  })

  it('keeps every external link on https', () => {
    const urls = [
      ...projects.flatMap((p) => [p.url, p.demo]),
      ...recentBuilds.flatMap((b) => [b.live, b.repo]),
    ].filter(Boolean) as string[]
    expect(urls.length).toBeGreaterThan(10)
    expect(urls.every((url) => url.startsWith('https://'))).toBe(true)
  })

  it('has a nav target for every section, including builds', () => {
    const ids = navLinks.map((link) => link.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain('builds')
    expect(ids).toContain('journey')
    expect(ids).toContain('contact')
  })

  it('documents every skill in the detail map', () => {
    expect(skills.length).toBeGreaterThan(30)
    for (const skill of skills) {
      expect(skillDetails[skill.name], `${skill.name} has a note`).toBeTruthy()
      expect(skillCategories).toContain(skill.category)
    }
  })

  it('keeps timeline entries unique and non-empty', () => {
    const keys = timeline.map((entry) => `${entry.title}::${entry.period}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(timeline.every((entry) => entry.points.length > 0)).toBe(true)
  })
})
