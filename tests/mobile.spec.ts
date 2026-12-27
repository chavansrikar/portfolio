import { expect, test, type Locator, type Page } from '@playwright/test'
import { heroProof } from '../src/data/site'

/**
 * Phone and touch-device guards.
 *
 * Encodes the mobile refinement: every phone viewport stays inside the
 * screen with the compact hero intact, touch controls meet 44px, inputs stay
 * at 16px so iOS does not zoom, long lists collapse behind ShowMore,
 * Exploration tiers disclose on demand, touch flows work via real taps, and
 * the page stays under its mobile height budget.
 */

test.use({ hasTouch: true })
test.describe.configure({ timeout: 90_000 })

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('srikar:booted', '1')
    localStorage.removeItem('srikar:gh-repos:v1')
  })
})

async function openAt(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#home h1')).toBeVisible()
  // Lazy sections resolve before we measure the whole page.
  await expect(page.locator('#contact')).toBeAttached()
  await page.waitForTimeout(350)
}

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
    for (let y = 0; y <= document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y)
      await wait(30)
    }
    window.scrollTo(0, 0)
    await wait(250)
  })
}

type TapIssue = { tag: string; text: string; width: number; height: number }
type InputMeasure = { label: string; fontSize: number }

/**
 * Measure every visible interactive control in `scope`. Inline typographic
 * links inside the hero are exempt (WCAG inline exception) and returned
 * separately so tests can pin exactly which four anchors are exempt.
 */
async function auditTargets(
  scope: Locator,
  options: { allowInlineHeroLinks?: boolean } = {}
): Promise<{ issues: TapIssue[]; exempt: string[]; inputs: InputMeasure[] }> {
  return scope.evaluate((root, opts) => {
    const issues: TapIssue[] = []
    const exempt: string[] = []
    const visible = (el: Element) => {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none')
        return false
      if (parseFloat(cs.opacity) < 0.5) return false
      if (el.closest('[hidden], .sr-only, [aria-hidden="true"], [inert]')) return false
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    }
    const controls = root.querySelectorAll<HTMLElement>(
      'a[href], button, [role="button"], [role="option"], input, select, textarea, summary'
    )
    for (const el of controls) {
      if (!visible(el)) continue
      const r = el.getBoundingClientRect()
      const text = (el.getAttribute('aria-label') || el.textContent || '')
        .replace(/\s+/g, ' ')
        .trim()
      if (opts.allowInlineHeroLinks && el.tagName === 'A' && el.closest('#home') && r.height < 24) {
        exempt.push(el.getAttribute('href') ?? '')
        continue
      }
      if (r.width < 43.5 || r.height < 43.5) {
        issues.push({
          tag: el.tagName,
          text: text.slice(0, 48),
          width: Math.round(r.width),
          height: Math.round(r.height),
        })
      }
    }
    const inputs = [...root.querySelectorAll<HTMLElement>('input, textarea, select')]
      .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none')
      .map((el) => ({
        label: el.getAttribute('aria-label') || el.id || el.getAttribute('name') || el.tagName,
        fontSize: parseFloat(getComputedStyle(el).fontSize),
      }))
    return { issues, exempt, inputs }
  }, options)
}

const VIEWPORT_MATRIX = [
  { w: 320, h: 568, firstScreen: true, callout: true },
  { w: 360, h: 640, firstScreen: true, callout: true },
  { w: 375, h: 667, firstScreen: true, callout: true },
  { w: 390, h: 844, firstScreen: true, callout: true },
  { w: 414, h: 896, firstScreen: true, callout: true },
  { w: 768, h: 1024, firstScreen: true, callout: false },
  { w: 844, h: 390, firstScreen: false, callout: false },
  { w: 667, h: 375, firstScreen: false, callout: false },
] as const

test('phone, tablet and landscape viewports stay inside the screen with the hero intact', async ({
  page,
}) => {
  for (const { w: width, h: height, firstScreen, callout: expectCallout } of VIEWPORT_MATRIX) {
    await openAt(page, width, height)

    const geo = await page.evaluate(() => {
      const rect = (selector: string) => {
        const el = document.querySelector(selector)
        if (!el) return null
        const r = el.getBoundingClientRect()
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        }
      }
      const vw = window.innerWidth
      const protruding: string[] = []
      for (const el of document.querySelectorAll('body *')) {
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'svg', 'path', 'CANVAS'].includes(el.tagName)) continue
        if (
          ![...el.childNodes].some(
            (node) => node.nodeType === 3 && (node.textContent || '').trim().length > 0
          )
        )
          continue
        if (el.closest('.sr-only, [hidden], [aria-hidden="true"]')) continue
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden') continue
        let clipped = false
        for (let a: Element | null = el; a; a = a.parentElement) {
          if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX)) {
            clipped = true
            break
          }
        }
        if (clipped) continue
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        if (r.right > vw + 1 || r.left < -1) {
          protruding.push(
            `${el.tagName}:${(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 32)}`
          )
        }
      }
      const calloutEl = document.querySelector<HTMLElement>('#home [data-annotate="hero-rustrush"]')
      const nameTarget = document.querySelector<HTMLElement>(
        '#home [role="button"][aria-label="Replay name animation"]'
      )
      const nb = nameTarget?.getBoundingClientRect()
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: vw,
        heading: rect('#home h1'),
        card: rect('#home [data-annotate="profile-card"]'),
        name: rect('#home [data-annotate="hero-name"]'),
        nameTarget: nb
          ? { left: nb.left, right: nb.right, top: nb.top, bottom: nb.bottom, height: nb.height, width: nb.width }
          : null,
        callout: rect('#home [data-annotate="hero-rustrush"]'),
        calloutVisible:
          !!calloutEl &&
          getComputedStyle(calloutEl).display !== 'none' &&
          calloutEl.getBoundingClientRect().height > 0,
        protruding,
      }
    })

    const tag = `${width}x${height}`
    expect(geo.scrollWidth, `no horizontal overflow at ${tag}`).toBeLessThanOrEqual(geo.innerWidth)
    expect(geo.protruding, `no text protrudes at ${tag}`).toEqual([])

    expect(geo.heading, `headline exists at ${tag}`).toBeTruthy()
    expect(geo.heading!.left, `headline left at ${tag}`).toBeGreaterThanOrEqual(-1)
    expect(geo.heading!.right, `headline right at ${tag}`).toBeLessThanOrEqual(width + 1)
    expect(geo.heading!.top, `headline on screen at ${tag}`).toBeGreaterThanOrEqual(0)
    await expect(page.locator('#home h1')).toContainText('AI-Native')
    await expect(page.locator('#home h1')).toContainText('Software Engineer')

    expect(geo.card, `portrait exists at ${tag}`).toBeTruthy()
    expect(geo.name, `pixel name exists at ${tag}`).toBeTruthy()
    for (const [label, box] of [
      ['portrait', geo.card!],
      ['pixel name', geo.name!],
    ] as const) {
      expect(box.left, `${label} left at ${tag}`).toBeGreaterThanOrEqual(-1)
      expect(box.right, `${label} right at ${tag}`).toBeLessThanOrEqual(width + 1)
      expect(box.top, `${label} top at ${tag}`).toBeGreaterThanOrEqual(0)
      expect(box.width, `${label} stays visible at ${tag}`).toBeGreaterThan(40)
      if (firstScreen) {
        expect(box.bottom, `${label} fits the first screen at ${tag}`).toBeLessThanOrEqual(height)
      }
    }

    // The pixel wordmark is a real 44px tap target.
    expect(geo.nameTarget, `name button exists at ${tag}`).toBeTruthy()
    expect(geo.nameTarget!.height, `name button height at ${tag}`).toBeGreaterThanOrEqual(43.5)
    expect(geo.nameTarget!.width, `name button width at ${tag}`).toBeGreaterThanOrEqual(43.5)
    expect(geo.nameTarget!.left, `name button left at ${tag}`).toBeGreaterThanOrEqual(-1)
    expect(geo.nameTarget!.right, `name button right at ${tag}`).toBeLessThanOrEqual(width + 1)

    if (expectCallout) {
      // Compact two-column portrait phone hero: the RustRush callout closes the first screen.
      expect(geo.calloutVisible, `RustRush callout visible at ${tag}`).toBe(true)
      expect(geo.callout, `callout rect at ${tag}`).toBeTruthy()
      expect(geo.callout!.left, `callout left at ${tag}`).toBeGreaterThanOrEqual(-1)
      expect(geo.callout!.right, `callout right at ${tag}`).toBeLessThanOrEqual(width + 1)
      expect(geo.callout!.top, `callout sits under the name at ${tag}`).toBeGreaterThan(
        geo.name!.bottom
      )
      expect(geo.callout!.bottom, `callout fits the first screen at ${tag}`).toBeLessThanOrEqual(
        height
      )
      const callout = page.locator('#home [data-annotate="hero-rustrush"]')
      await expect(callout).toBeVisible()
      await expect(callout).toHaveAttribute('href', 'https://rust-power-showcase.vercel.app')
      await expect(callout).toContainText('RustRush 2.0')
      await expect(callout).toContainText(/core project/i)
    } else {
      // From sm up the portrait sits beside the copy; the mobile bridge is hidden.
      await expect(page.locator('#home [data-annotate="hero-rustrush"]')).toBeHidden()
    }
  }
})

test('motion-on hero proof line stays static, complete and aligned with the headline', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const expected = heroProof.text
  expect(expected).toBe('pdflo 72 tools · MIT')

  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('#home [data-hero-proof]')).toBeVisible()

    const probe = await page.evaluate(
      async ({ timeoutMs }) => {
        const line = document.querySelector<HTMLElement>('#home [data-hero-proof]')
        const textEl = document.querySelector<HTMLElement>('#home [data-hero-proof-text]')
        const home = document.querySelector<HTMLElement>('#home')
        const callout = document.querySelector<HTMLElement>(
          '#home [data-annotate="hero-rustrush"]'
        )
        const column = line?.parentElement
        const heading = document.querySelector<HTMLElement>('#home h1')
        if (!line || !textEl || !home || !callout || !column || !heading) {
          throw new Error('hero proof line or first-screen elements missing')
        }

        const seen = new Set<string>()
        const metrics = {
          samples: 0,
          maxLineHeight: 0,
          minLineHeight: Number.POSITIVE_INFINITY,
          maxLineRight: 0,
          columnRight: column.getBoundingClientRect().right,
          maxScrollWidth: 0,
          maxHeroHeight: 0,
          minCalloutBottom: Number.POSITIVE_INFINITY,
          maxCalloutBottom: 0,
          lineLeft: line.getBoundingClientRect().left,
          headingLeft: heading.getBoundingClientRect().left,
        }

        const sample = () => {
          const current = (textEl.textContent ?? '').trim()
          seen.add(current)
          const lineRect = line.getBoundingClientRect()
          const homeRect = home.getBoundingClientRect()
          const calloutRect = callout.getBoundingClientRect()
          metrics.samples += 1
          metrics.maxLineHeight = Math.max(metrics.maxLineHeight, lineRect.height)
          metrics.minLineHeight = Math.min(metrics.minLineHeight, lineRect.height)
          metrics.maxLineRight = Math.max(metrics.maxLineRight, lineRect.right)
          metrics.maxScrollWidth = Math.max(
            metrics.maxScrollWidth,
            document.documentElement.scrollWidth
          )
          metrics.maxHeroHeight = Math.max(metrics.maxHeroHeight, homeRect.height)
          metrics.minCalloutBottom = Math.min(metrics.minCalloutBottom, calloutRect.bottom)
          metrics.maxCalloutBottom = Math.max(metrics.maxCalloutBottom, calloutRect.bottom)
        }

        await new Promise<void>((resolve) => {
          const started = performance.now()
          const timer = window.setInterval(() => {
            sample()
            if (performance.now() - started > timeoutMs) {
              window.clearInterval(timer)
              sample()
              resolve()
            }
          }, 40)
        })

        return {
          seen: [...seen],
          metrics,
          cursorGlyphs: /[▊▌|_]/.test(textEl.textContent ?? ''),
        }
      },
      { timeoutMs: 1200 }
    )

    const tag = `${width}x${height}`
    expect(probe.seen, `proof text never changes or types partially at ${tag}`).toEqual([
      expected,
    ])
    expect(probe.cursorGlyphs, `no fake cursor in the proof line at ${tag}`).toBe(false)
    expect(probe.metrics.samples, `proof line was sampled at ${tag}`).toBeGreaterThan(15)
    expect(probe.metrics.maxLineHeight, `proof line stays single-line at ${tag}`).toBeLessThan(20)
    expect(
      probe.metrics.maxLineHeight - probe.metrics.minLineHeight,
      `proof line height never shifts at ${tag}`
    ).toBeLessThanOrEqual(0.5)
    expect(
      probe.metrics.maxLineRight,
      `proof line stays inside its column at ${tag}`
    ).toBeLessThanOrEqual(probe.metrics.columnRight + 0.5)
    expect(
      probe.metrics.columnRight - probe.metrics.maxLineRight,
      `proof line keeps breathing room at ${tag}`
    ).toBeGreaterThanOrEqual(2)
    expect(
      Math.abs(probe.metrics.lineLeft - probe.metrics.headingLeft),
      `proof line aligns with the headline at ${tag}`
    ).toBeLessThanOrEqual(0.5)
    expect(
      probe.metrics.maxScrollWidth,
      `no horizontal overflow while sampled at ${tag}`
    ).toBeLessThanOrEqual(width)
    expect(
      probe.metrics.maxHeroHeight,
      `hero height stays at the viewport at ${tag}`
    ).toBeLessThanOrEqual(height + 1)
    expect(
      probe.metrics.maxCalloutBottom,
      `RustRush callout stays on the first screen at ${tag}`
    ).toBeLessThanOrEqual(height + 0.5)
    expect(
      probe.metrics.maxCalloutBottom - probe.metrics.minCalloutBottom,
      `RustRush callout never shifts at ${tag}`
    ).toBeLessThanOrEqual(1)
  }
})

test('touch targets are 44px, inline hero links are the only exception, and inputs stay 16px', async ({
  page,
}) => {
  const inlineHeroLinks = [
    '#nasa',
    '#philosophy',
    'https://www.linkedin.com/in/chavansrikar/',
    'mailto:chavansrikar@gmail.com',
  ]

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [844, 390],
  ] as const) {
    await openAt(page, width, height)
    await scrollThrough(page)

    const tag = `${width}x${height}`
    const pageAudit = await auditTargets(page.locator('body'), { allowInlineHeroLinks: true })
    expect(pageAudit.issues, `controls under 44px at ${tag}`).toEqual([])
    expect(pageAudit.exempt.sort(), `only the four inline hero links are exempt at ${tag}`).toEqual(
      [...inlineHeroLinks].sort()
    )
    expect(pageAudit.inputs.length, `contact inputs exist at ${tag}`).toBeGreaterThanOrEqual(3)
    for (const input of pageAudit.inputs) {
      expect(input.fontSize, `${input.label} input font-size at ${tag}`).toBeGreaterThanOrEqual(16)
    }

    // The mobile drawer opens from the header and every control inside it is 44px.
    await page.getByRole('button', { name: 'Open menu' }).tap()
    const drawer = page.getByRole('dialog', { name: 'Navigation menu' })
    await expect(drawer).toBeVisible()
    const drawerAudit = await auditTargets(drawer)
    expect(drawerAudit.issues, `drawer controls under 44px at ${tag}`).toEqual([])

    // Quick jump opens the palette; its combobox is 16px and controls are 44px.
    await drawer.getByRole('button', { name: /Quick jump/i }).tap()
    const palette = page.locator('[data-dialog="command-palette"]')
    await expect(palette).toBeVisible()
    const paletteAudit = await auditTargets(palette)
    expect(paletteAudit.issues, `palette controls under 44px at ${tag}`).toEqual([])
    expect(paletteAudit.inputs.length, `palette search input exists at ${tag}`).toBeGreaterThan(0)
    for (const input of paletteAudit.inputs) {
      expect(input.fontSize, `palette input font-size at ${tag}`).toBeGreaterThanOrEqual(16)
    }
    await page.getByRole('button', { name: 'Close command palette' }).tap()
    await expect(palette).toBeHidden()
  }
})

test('long mobile lists start short and expand on tap, with Journey filters and notes', async ({
  page,
}) => {
  await openAt(page, 390, 844)
  const cards = page.getByTestId('timeline-card')

  // Builds: 4 → 10.
  await page.locator('#builds').scrollIntoViewIfNeeded()
  await expect(page.locator('#builds article')).toHaveCount(4)
  const buildsMore = page.getByRole('button', { name: /show 6 builds/i })
  await expect(buildsMore).toBeVisible()
  await buildsMore.tap()
  await expect(page.locator('#builds article')).toHaveCount(10)
  await expect(buildsMore).toHaveCount(0)

  // Projects: 6 → 18.
  await page.locator('#work').scrollIntoViewIfNeeded()
  await expect(page.locator('#work article')).toHaveCount(6)
  const projectsMore = page.getByRole('button', { name: /show 12 projects/i })
  await expect(projectsMore).toBeVisible()
  await projectsMore.tap()
  await expect(page.locator('#work article')).toHaveCount(18)
  await expect(projectsMore).toHaveCount(0)

  // GitHub repos: 6 → 12.
  await page.locator('#github').scrollIntoViewIfNeeded()
  const repoLinks = page.locator('#github a[href^="https://github.com/chavansrikar/"]')
  await expect(repoLinks).toHaveCount(6)
  const reposMore = page.getByRole('button', { name: /show 6 repos/i })
  await expect(reposMore).toBeVisible()
  await reposMore.tap()
  await expect(repoLinks).toHaveCount(12)
  await expect(reposMore).toHaveCount(0)

  // Journey: 4 → 12 entries, filters re-collapse, notes start open and toggle.
  await page.locator('#journey').scrollIntoViewIfNeeded()
  await expect(cards).toHaveCount(4)
  const journey = page.locator('#journey')
  const entriesMore = journey.getByRole('button', { name: /show 8 entries/i })
  await expect(entriesMore).toBeVisible()
  await entriesMore.tap()
  await expect(cards).toHaveCount(12)
  await expect(entriesMore).toHaveCount(0)
  const box = await cards.first().boundingBox()
  expect(box?.width, 'timeline cards stay inside the phone width').toBeLessThanOrEqual(390)

  await journey.getByRole('button', { name: 'Achievements' }).tap()
  await expect(cards).toHaveCount(4)
  await expect(cards.first()).toContainText('NASA Space Apps')
  const achMore = journey.getByRole('button', { name: /show 3 entries/i })
  await expect(achMore).toBeVisible()
  await achMore.tap()
  await expect(cards).toHaveCount(7)

  // Switching filters resets the disclosure back to the compact initial count.
  await journey.getByRole('button', { name: 'All', exact: true }).tap()
  await expect(cards).toHaveCount(4)
  await expect(journey.getByRole('button', { name: /show 8 entries/i })).toBeVisible()

  const notesToggle = page.locator('#journey button[aria-controls^="journey-notes-"]').first()
  await expect(notesToggle).toHaveAttribute('aria-expanded', 'true')
  const notesId = await notesToggle.getAttribute('aria-controls')
  expect(notesId, 'notes toggle points at a list').toBeTruthy()
  const notes = page.locator(`[id="${notesId}"]`)
  await expect(notes).toBeVisible()
  await notesToggle.tap()
  await expect(notesToggle).toHaveAttribute('aria-expanded', 'false')
  await expect(notes).toBeHidden()
  await notesToggle.tap()
  await expect(notesToggle).toHaveAttribute('aria-expanded', 'true')
  await expect(notes).toBeVisible()
})

test('Exploration starts with only Implemented open on phones and discloses tiers on tap', async ({
  page,
}) => {
  await openAt(page, 390, 844)
  await page.locator('#exploration').scrollIntoViewIfNeeded()

  const implemented = page.locator('#exploration-implemented')
  const learning = page.locator('#exploration-learning')
  const exploring = page.locator('#exploration-exploring')

  await expect(implemented).toBeVisible()
  await expect(implemented.locator('li')).toHaveCount(7)
  await expect(learning).toBeHidden()
  await expect(exploring).toBeHidden()

  // Collapsed tiers expose a + control that announces its state.
  const showLearning = page.getByRole('button', { name: 'Show Currently learning tier' })
  await expect(showLearning).toHaveAttribute('aria-expanded', 'false')
  await expect(showLearning).toHaveAttribute('aria-controls', 'exploration-learning')
  const learningBox = await showLearning.boundingBox()
  expect(learningBox?.height, 'tier toggle height').toBeGreaterThanOrEqual(43.5)
  expect(learningBox?.width, 'tier toggle width').toBeGreaterThanOrEqual(43.5)

  await showLearning.tap()
  await expect(learning).toBeVisible()
  await expect(learning.locator('li')).toHaveCount(5)
  const hideLearning = page.getByRole('button', { name: 'Hide Currently learning tier' })
  await expect(hideLearning).toHaveAttribute('aria-expanded', 'true')
  await hideLearning.tap()
  await expect(learning).toBeHidden()
  await expect(implemented).toBeVisible()

  const showExploring = page.getByRole('button', { name: 'Show Exploring next tier' })
  await showExploring.tap()
  await expect(exploring).toBeVisible()
  await expect(exploring.locator('li')).toHaveCount(4)
  await expect(implemented).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Hide Exploring next tier' })
  ).toHaveAttribute('aria-expanded', 'true')
})

test('desktop keeps every timeline entry and all Exploration tiers open', async ({ page }) => {
  for (const [width, height] of [
    [1024, 768],
    [1440, 900],
  ] as const) {
    await openAt(page, width, height)
    await page.locator('#journey').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('timeline-card'), `all timeline entries at ${width}`).toHaveCount(
      12
    )
    await expect(
      page.locator('#journey').getByRole('button', { name: /show \d+ entries/i })
    ).toHaveCount(0)

    await page.locator('#exploration').scrollIntoViewIfNeeded()
    for (const id of [
      'exploration-implemented',
      'exploration-learning',
      'exploration-exploring',
    ] as const) {
      await expect(page.locator(`#${id}`), `${id} open at ${width}`).toBeVisible()
    }
    const toggles = page.locator('#exploration button[aria-controls^="exploration-"]')
    await expect(toggles).toHaveCount(3)
    const display = await toggles.evaluateAll((els) => els.map((el) => getComputedStyle(el).display))
    expect(display, `tier toggles hidden on desktop at ${width}`).toEqual(['none', 'none', 'none'])
  }
})

test('the Impact ledger links all four results and works on the smallest phone', async ({
  page,
}) => {
  await openAt(page, 320, 568)
  const impact = page.locator('#impact')
  await expect(impact).toBeVisible()
  const links = impact.locator('a[href]')
  await expect(links).toHaveCount(4)

  const expected = [
    '#nasa',
    'https://lnkd.in/p/d5VwF7Dm',
    'https://www.linkedin.com/posts/chavansrikar_learningneverstops-mybharat-budget2026-activity-7424484938600615936-MoEO',
    '#github',
  ]
  expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual(
    expected
  )
  await expect(impact).toContainText('1st')
  await expect(impact).toContainText('NASA Space Apps 2026')
  await expect(impact).toContainText('8 / 13')
  await expect(impact).toContainText('VBYLD 2026 state level')
  await expect(impact).toContainText('83%')
  await expect(impact).toContainText('Budget Quest 2026')
  await expect(impact).toContainText('Across 36 public repos')

  const cells = await links.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect()
      return { left: r.left, right: r.right, width: r.width, height: r.height }
    })
  )
  for (const [i, cell] of cells.entries()) {
    expect(cell.left, `impact cell ${i} left`).toBeGreaterThanOrEqual(-1)
    expect(cell.right, `impact cell ${i} right`).toBeLessThanOrEqual(321)
    expect(cell.width, `impact cell ${i} width`).toBeGreaterThanOrEqual(80)
    expect(cell.height, `impact cell ${i} height`).toBeGreaterThanOrEqual(43.5)
  }
})

test('touch flows: drawer, palette, case study, notes, skill detail and anchor links', async ({
  page,
}) => {
  await openAt(page, 390, 844)

  // Drawer: open, navigate to About, drawer closes and the section lands on screen.
  await page.getByRole('button', { name: 'Open menu' }).tap()
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('link', { name: /About/ }).tap()
  await expect(drawer).toBeHidden()
  await expect(page).toHaveURL(/#about$/)
  await expect(page.locator('#about')).toBeInViewport()

  // Hero NASA text link scrolls to the MissionLog chapter.
  await page.evaluate(() => window.scrollTo(0, 0))
  const heroNasa = page.locator('#home a[href="#nasa"]')
  await expect(heroNasa).toBeVisible()
  await heroNasa.tap()
  await expect(page).toHaveURL(/#nasa$/)
  await expect(page.locator('#nasa')).toBeVisible()
  await expect(page.locator('#nasa')).toBeInViewport()

  // Impact GitHub cell jumps to the repository feed.
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.locator('#impact a[href="#github"]').tap()
  await expect(page).toHaveURL(/#github$/)
  await expect(page.locator('#github')).toBeInViewport()

  // Build notes: expand and collapse from a tap.
  await page.locator('#builds').scrollIntoViewIfNeeded()
  const build = page.locator('#builds article').first()
  const notesButton = build.getByRole('button', { name: /Problem & what I learned/i })
  await expect(notesButton).toHaveAttribute('aria-expanded', 'false')
  await notesButton.tap()
  await expect(notesButton).toHaveAttribute('aria-expanded', 'true')
  await expect(build).toContainText('Problem:')
  await expect(build).toContainText('Learned:')
  await notesButton.tap()
  await expect(notesButton).toHaveAttribute('aria-expanded', 'false')
  await expect(build).not.toContainText('Problem:')

  // Skill tile opens the detail dialog; its close button is a 44px tap target.
  await page.locator('#skills').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'About Python' }).tap()
  const skillDialog = page.locator('[data-dialog="skill-detail"]')
  await expect(skillDialog).toBeVisible()
  await expect(skillDialog).toContainText('Python')
  expect((await auditTargets(skillDialog)).issues, 'skill dialog targets').toEqual([])
  await skillDialog.getByRole('button', { name: 'Close skill detail' }).tap()
  await expect(skillDialog).toBeHidden()

  // Project card opens the case-study dialog; tap close dismisses it.
  await page.locator('#work').scrollIntoViewIfNeeded()
  const projectCard = page.locator('#work article').first()
  await projectCard.locator('h3').first().tap()
  const caseDialog = page.locator('[data-dialog="project"]')
  await expect(caseDialog).toBeVisible()
  await expect(caseDialog).toHaveAttribute('aria-modal', 'true')
  await expect(caseDialog).toContainText('What I learned')
  expect((await auditTargets(caseDialog)).issues, 'case study dialog targets').toEqual([])
  await caseDialog.getByRole('button', { name: 'Close case study' }).tap()
  await expect(caseDialog).toBeHidden()
})

test('mobile page height stays under the 34,000px budget at 390x844', async ({ page }) => {
  await openAt(page, 390, 844)
  await scrollThrough(page)
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  expect(height, '390x844 document height').toBeLessThan(34_000)
  expect(height, 'page still renders its full content').toBeGreaterThan(24_000)
})
