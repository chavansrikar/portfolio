import { describe, expect, it } from 'vitest'
import {
  aiWorkflow,
  engineeringPhilosophy,
  navLinks,
  pianoCaseStudy,
  projects,
  recentBuilds,
  skillCategories,
  skillDetails,
  skills,
  technicalInterests,
  timeline,
} from './site'

describe('portfolio content invariants', () => {
  it('uses unique project and build slugs', () => {
    const slugs = [...projects, ...recentBuilds].map((item) => item.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('documents the problem and a concrete lesson for every project and build', () => {
    for (const project of projects) {
      expect(project.problem.length, `${project.slug} has a problem`).toBeGreaterThan(20)
      expect(project.learned.length, `${project.slug} has a lesson`).toBeGreaterThan(20)
      expect(project.url, `${project.slug} has a GitHub link`).toMatch(
        /^https:\/\/github\.com\/chavansrikar\//
      )
    }
    for (const build of recentBuilds) {
      expect(build.problem.length, `${build.slug} has a problem`).toBeGreaterThan(20)
      expect(build.learned.length, `${build.slug} has a lesson`).toBeGreaterThan(20)
    }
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
    for (const id of ['philosophy', 'piano', 'builds', 'exploration', 'journey', 'contact']) {
      expect(ids).toContain(id)
    }
  })

  it('documents PianoLab without inventing hardware', () => {
    const piano = projects.find((p) => p.slug === 'pianolab')
    expect(piano?.featured).toBe(true)
    expect(piano?.caseStudy?.blocks.length).toBeGreaterThanOrEqual(6)
    expect(piano?.caseStudy?.blocks.map((b) => b.label)).toContain('Interface / hardware boundary')
    expect(piano?.url).toBe(pianoCaseStudy.repo)
    expect(pianoCaseStudy.repo).toMatch(/^https:\/\/github\.com\/chavansrikar\/pianolab$/)
  })

  it('keeps philosophy, workflow and interest tiers complete', () => {
    expect(engineeringPhilosophy.length).toBeGreaterThanOrEqual(6)
    expect(aiWorkflow.length).toBeGreaterThanOrEqual(5)
    for (const tier of ['implemented', 'learning', 'exploring'] as const) {
      expect(technicalInterests[tier].length).toBeGreaterThan(0)
    }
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
