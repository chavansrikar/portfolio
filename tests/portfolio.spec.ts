import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { annotationFor } from '../src/data/annotations'

test.beforeEach(async ({ page }) => {
  // Skip the one-time boot animation so tests exercise the real site.
  await page.addInitScript(() => sessionStorage.setItem('srikar:booted', '1'))
})

async function open(page: Page, width: number, height = 900) {
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await expect(page.locator('#home')).toBeVisible()
  // Wait for the lazy-loaded sections before counting or jumping to them.
  await expect(page.locator('#contact')).toBeAttached()
  await page.waitForTimeout(350)
}

test('has no horizontal overflow at phone, tablet and desktop widths', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await open(page, width)
    const layout = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>('#home .ascii.flex')
      const wrap = row?.parentElement
      const last = row?.lastElementChild
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        heroFits: !!(
          row &&
          wrap &&
          last &&
          last.getBoundingClientRect().right <= wrap.getBoundingClientRect().right + 0.5
        ),
      }
    })
    expect(layout.scrollWidth, `no overflow at ${width}px`).toBeLessThanOrEqual(layout.innerWidth)
    expect(layout.heroFits, `hero name fits at ${width}px`).toBe(true)
  }
})

test('every ASCII glyph uses one near-black ink, with the crab accents reserved', async ({
  page,
}) => {
  // One ink family: near-black #0b0b0b everywhere, except the hero name and
  // navbar monogram, which opt into the deep crab accent #bf3620.
  for (const width of [320, 1440]) {
    await open(page, width)
    const inks = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.ascii')]
        .filter((el) => el.textContent?.trim())
        .map((el) => ({
          accent: !!el.closest('.ascii-orange'),
          color: getComputedStyle(el).color,
        }))
    )
    expect(inks.length, `glyph count at ${width}px`).toBeGreaterThan(20)
    for (const ink of inks) {
      expect(ink.color, `ASCII ink at ${width}px`).toBe(
        ink.accent ? 'rgb(191, 54, 32)' : 'rgb(11, 11, 11)'
      )
    }
  }
})

test('hero ASCII name and navbar monogram carry the crab accent', async ({ page }) => {
  await open(page, 1440)
  // The hero wrapper opts in with ascii-orange; the glyph row paints #bf3620.
  const hero = page.locator('#home .ascii-orange').first()
  const heroGlyphs = page.locator('#home .ascii.flex').first()
  const monogram = page.locator('header a[aria-label="Back to top"] .ascii-orange').first()

  await expect(hero).toHaveClass(/ascii-orange/)
  await expect(heroGlyphs).toHaveCSS('color', 'rgb(191, 54, 32)')
  await expect(monogram).toHaveClass(/ascii-orange/)
  await expect(monogram).toHaveCSS('color', 'rgb(191, 54, 32)')
  // The hero terminal card, availability badge and scan-line animation are gone.
  await expect(page.locator('#home [data-annotate="hero-terminal"]')).toHaveCount(0)
  await expect(page.locator('#home')).not.toContainText('srikar@ai')
  await expect(page.locator('#home')).not.toContainText(/available for collaborations/i)
  await expect(page.locator('#home .hero-scan')).toHaveCount(0)
})

test('profile card keeps the portrait primary with one LinkedIn edge link', async ({ page }) => {
  await open(page, 1440)
  const card = page.locator('#home [data-annotate="profile-card"]')
  const linkedin = card.getByTestId('profile-linkedin')
  await expect(card.locator('img')).toBeVisible()
  await expect(card.locator('a')).toHaveCount(1)
  await expect(linkedin).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/chavansrikar/'
  )
  await expect(linkedin).toHaveAttribute('target', '_blank')
  await expect(linkedin).toHaveAccessibleName(/LinkedIn/i)
  // At rest the card still reads as a portrait, not a wall of profile copy.
  for (const text of ['online · bhongir', 'Chavan Srikar', 'AI-Native Software Engineer']) {
    await expect(card, `profile card has no "${text}" overlay`).not.toContainText(text)
  }
})

test('profile portrait shuffles toward the hovered edge and reveals LinkedIn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 1440)
  const card = page.locator('#home [data-annotate="profile-card"]')
  const frame = card.getByTestId('profile-edge-frame')
  const link = card.getByTestId('profile-linkedin')
  const tab = link.locator('.profile-linkedin__tab')
  const shuffle = card.getByTestId('profile-shuffle')
  await card.scrollIntoViewIfNeeded()
  await page.mouse.move(5, 5)

  await expect(link).toBeVisible()
  await expect(frame).toHaveAttribute('data-edge', 'false')
  await expect(frame).toHaveAttribute('data-side', 'right')

  const frameBox = (await frame.boundingBox())!
  const restBox = (await link.boundingBox())!
  // Only the 44px tab peeks in from the right edge at rest.
  expect(restBox.x).toBeGreaterThan(frameBox.x + frameBox.width - 50)
  expect(restBox.x).toBeLessThan(frameBox.x + frameBox.width - 38)

  const readShift = () =>
    shuffle.evaluate((el) => {
      const transform = getComputedStyle(el).transform
      return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41
    })
  expect(Math.abs(await readShift())).toBeLessThan(0.5)

  // Right edge: the drawer opens from the right and the portrait shuffles left.
  await page.mouse.move(frameBox.x + frameBox.width - 6, frameBox.y + frameBox.height * 0.5)
  await expect(frame).toHaveAttribute('data-edge', 'true')
  await expect(frame).toHaveAttribute('data-side', 'right')
  await expect.poll(readShift).toBeLessThan(-6)
  const rightBox = (await link.boundingBox())!
  expect(rightBox.x).toBeLessThan(restBox.x - 40)
  await expect(link).toContainText('LinkedIn')
  await expect(link).toContainText('@chavansrikar')

  // Top-left corner: the drawer crosses to the left, the portrait shuffles right.
  await page.mouse.move(frameBox.x + 6, frameBox.y + frameBox.height * 0.2)
  await expect(frame).toHaveAttribute('data-edge', 'true')
  await expect(frame).toHaveAttribute('data-side', 'left')
  await expect.poll(readShift).toBeGreaterThan(6)
  const leftBox = (await link.boundingBox())!
  expect(leftBox.x).toBeGreaterThan(frameBox.x - 2)
  expect(leftBox.x).toBeLessThan(frameBox.x + 8)

  // Safe interior (right of the open left drawer): the drawer retracts to its
  // last edge, leaving only the 44px tab against the left border, and the
  // portrait recentres.
  await page.mouse.move(frameBox.x + frameBox.width * 0.7, frameBox.y + frameBox.height * 0.5)
  await expect(frame).toHaveAttribute('data-edge', 'false')
  await expect.poll(async () => Math.abs(await readShift())).toBeLessThan(0.5)
  await expect
    .poll(async () => Math.abs((await tab.boundingBox())!.x - frameBox.x))
    .toBeLessThan(4)
  const closedTabBox = (await tab.boundingBox())!
  expect(closedTabBox.x).toBeGreaterThan(frameBox.x - 2)
  expect(closedTabBox.x).toBeLessThan(frameBox.x + 8)

  // Keyboard focus opens the same drawer without a pointer.
  await page.mouse.move(5, 5)
  await link.focus()
  await expect(link).toBeFocused()
  await expect.poll(async () => Math.abs(await readShift())).toBeGreaterThan(6)
  await expect
    .poll(async () => Math.abs((await link.boundingBox())!.x - frameBox.x))
    .toBeLessThan(4)
  const focusBox = (await link.boundingBox())!
  expect(focusBox.x).toBeGreaterThan(frameBox.x - 2)
  expect(focusBox.x).toBeLessThan(frameBox.x + 8)
  await link.evaluate((el) => (el as HTMLElement).blur())
  await expect.poll(async () => Math.abs(await readShift())).toBeLessThan(0.5)
})

test('profile edge shuffle stays still under reduced motion while LinkedIn stays reachable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, 1440)
  const card = page.locator('#home [data-annotate="profile-card"]')
  const frame = card.getByTestId('profile-edge-frame')
  const link = card.getByTestId('profile-linkedin')
  const shuffle = card.getByTestId('profile-shuffle')
  await card.scrollIntoViewIfNeeded()
  await page.mouse.move(5, 5)

  const frameBox = (await frame.boundingBox())!
  const restBox = (await link.boundingBox())!
  expect(restBox.x).toBeGreaterThan(frameBox.x + frameBox.width - 50)

  await page.mouse.move(frameBox.x + frameBox.width - 6, frameBox.y + frameBox.height * 0.5)
  await expect(frame).toHaveAttribute('data-edge', 'true')
  expect(
    await shuffle.evaluate((el) => getComputedStyle(el).transform)
  ).toBe('none')
  expect(
    await link.evaluate((el) => getComputedStyle(el).transitionDuration)
  ).toBe('0s')
  const openBox = (await link.boundingBox())!
  expect(openBox.x).toBeLessThan(restBox.x - 40)
  await expect(link).toHaveAttribute('href', /linkedin\.com\/in\/chavansrikar/)
})

test('hero name sits under the portrait as pixel-perfect SVG blocks', async ({ page }) => {
  await open(page, 1440)
  const card = page.locator('#home [data-annotate="profile-card"]')
  const wordmark = page.locator('#home [data-annotate="hero-name"]')
  await expect(wordmark).toBeVisible()
  const cardBox = (await card.boundingBox())!
  const nameBox = (await wordmark.boundingBox())!
  expect(nameBox.y).toBeGreaterThan(cardBox.y + cardBox.height - 1)
  expect(
    Math.abs(nameBox.x + nameBox.width / 2 - (cardBox.x + cardBox.width / 2))
  ).toBeLessThan(2)

  const stats = await wordmark.evaluate((el) => {
    const row = el.querySelector<HTMLElement>('.ascii.flex')
    return {
      letters: row?.children.length ?? 0,
      glyphs: el.querySelectorAll('svg').length,
      pixels: el.querySelectorAll('svg rect').length,
      text: (row?.textContent ?? '').trim(),
      color: row ? getComputedStyle(row).color : '',
    }
  })
  expect(stats.letters).toBe('CHAVAN SRIKAR'.length)
  expect(stats.glyphs).toBe(stats.letters)
  expect(stats.pixels).toBeGreaterThan(50)
  // True SVG pixels instead of font-dependent block glyphs.
  expect(stats.text).toBe('')
  expect(stats.color).toBe('rgb(191, 54, 32)')
})

test('profile portrait hover ignites a particle galaxy, without overlay text or photo filter', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 1440)
  const card = page.locator('#home [data-annotate="profile-card"]')
  await card.scrollIntoViewIfNeeded()
  const box = (await card.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4)
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.55, { steps: 12 })
  await expect(card).not.toContainText('ASCII MODE')
  await expect(card).not.toContainText('rend 60fps')
  const filter = await card.locator('img').evaluate((el) => getComputedStyle(el).filter)
  expect(filter === 'none' || filter === '').toBe(true)

  const canvas = card.locator('canvas[data-nova-canvas]')
  await expect(canvas).toHaveCount(1)
  await page.waitForTimeout(700)
  const lit = await canvas.evaluate((el) => {
    const c = el as HTMLCanvasElement
    const ctx = c.getContext('2d')
    if (!ctx || !c.width || !c.height) return 0
    const data = ctx.getImageData(0, 0, c.width, c.height).data
    let count = 0
    for (let i = 3; i < data.length; i += 40) {
      if (data[i] > 0) count++
    }
    return count
  })
  expect(lit).toBeGreaterThan(20)
})

test('page has a cream paper background and dark body text', async ({ page }) => {
  await open(page, 1440)
  const theme = await page.evaluate(() => {
    const channels = (value: string) =>
      (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
    const body = getComputedStyle(document.body)
    const root = getComputedStyle(document.documentElement)
    const transparent = /^(transparent|rgba\(0, 0, 0, 0\))$/
    return {
      bg: channels(
        transparent.test(body.backgroundColor) ? root.backgroundColor : body.backgroundColor
      ),
      text: channels(body.color),
    }
  })
  expect(theme.bg.length).toBe(3)
  expect(theme.text.length).toBe(3)
  // NASA cream grid paper: #f6f3e7 = rgb(246, 243, 231).
  const cream = [246, 243, 231]
  theme.bg.forEach((channel, i) => {
    expect(Math.abs(channel - cream[i]), 'cream background channel').toBeLessThanOrEqual(4)
  })
  for (const channel of theme.text) expect(channel).toBeLessThanOrEqual(80)
})

test('mobile show-more controls reveal the full lists', async ({ page }) => {
  await open(page, 390, 844)
  expect(await page.locator('#builds article').count()).toBe(4)
  expect(await page.locator('#work article').count()).toBe(6)
  await expect(
    page.locator('#github a[href^="https://github.com/chavansrikar/"]')
  ).toHaveCount(6)

  for (const [label, selector, total] of [
    [/show 3 builds/i, '#builds article', 7],
    [/show 5 projects/i, '#work article', 11],
    [/show 6 repos/i, '#github a[href^="https://github.com/chavansrikar/"]', 12],
  ] as const) {
    const button = page.getByRole('button', { name: label })
    await button.scrollIntoViewIfNeeded()
    await button.click()
    await expect(page.locator(selector)).toHaveCount(total)
  }
})

test('command palette opens with Ctrl+K, filters and navigates', async ({ page }) => {
  await open(page, 1440)
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Command palette' })
  await expect(dialog).toBeVisible()
  // Default view is a calm section grid — no repeated captions or ASCII chrome.
  await expect(dialog).not.toContainText('JUMP TO SECTION')
  await expect(dialog.locator('[role="option"]')).toHaveCount(13)

  await page.getByRole('combobox', { name: 'Search commands' }).fill('journey')
  await expect(dialog.getByRole('option').first()).toContainText('Journey')
  await page.keyboard.press('Enter')

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#journey$/)
})

test('RustRush leads latest builds, is searchable and GitHub stats are current', async ({
  page,
}) => {
  await open(page, 1440)
  const builds = page.locator('#builds article')
  await expect(builds).toHaveCount(7)
  const first = builds.first()
  await expect(first).toContainText('RustRush 2.0')
  await expect(first).toContainText('Showcase')
  await expect(first).toContainText('Live')
  await expect(first.locator('a[href="https://rust-power-showcase.vercel.app"]')).toHaveCount(1)
  await expect(
    first.locator('a[href="https://github.com/chavansrikar/rust-power-showcase"]')
  ).toHaveCount(1)
  await expect(page.locator('#home [data-annotate="hero-rustrush"]')).toHaveAttribute(
    'href',
    'https://rust-power-showcase.vercel.app'
  )

  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Command palette' })
  await expect(dialog).toBeVisible()
  await page.getByRole('combobox', { name: 'Search commands' }).fill('rust')
  await expect(dialog.getByRole('option').first()).toContainText('RustRush 2.0')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  const impact = page.locator('#impact')
  await expect(impact).toContainText('35')
  await expect(impact).toContainText('Across 32 public repos')

  const about = page.locator('#about')
  const repoCard = about.locator('div.border-2', { hasText: 'Public repos' }).first()
  await repoCard.scrollIntoViewIfNeeded()
  await expect(repoCard).toContainText('32')
  const starCard = about.locator('div.border-2', { hasText: 'GitHub stars' }).first()
  await expect(starCard).toContainText('35')

  const ghTerminal = page.locator('#github pre', { hasText: 'gh api user' })
  await expect(ghTerminal).toContainText('18')
})

test('the command palette keeps focus inside its dialog', async ({ page }) => {
  await open(page, 1440)
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Command palette' })
  await expect(dialog).toBeVisible()

  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab')
    const inside = await page.evaluate(
      () => !!document.activeElement?.closest('[data-dialog="command-palette"]')
    )
    expect(inside, `focus stays in the palette after ${i + 1} tabs`).toBe(true)
  }

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('journey filters narrow the timeline and restore it', async ({ page }) => {
  await open(page, 1440)
  await page.locator('#journey').scrollIntoViewIfNeeded()
  await expect(page.getByTestId('timeline-card')).toHaveCount(12)

  await page.getByRole('button', { name: 'Achievements' }).click()
  await expect(page.getByTestId('timeline-card')).toHaveCount(7)
  await expect(page.getByTestId('timeline-card').first()).toContainText('NASA Space Apps')

  await page.locator('#journey').getByRole('button', { name: 'All', exact: true }).click()
  await expect(page.getByTestId('timeline-card')).toHaveCount(12)
})

test('skill tiles open a detail dialog that Escape closes', async ({ page }) => {
  await open(page, 390, 844)
  await page.locator('#skills').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'About Python' }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Python')
  await expect(dialog).toContainText('preprocessing')

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'About Python' })).toBeFocused()
})

test.describe('section deep links', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('the section glyph copies a link', async ({ page }) => {
    await open(page, 1440)
    const button = page.getByRole('button', { name: /Copy link to Latest builds section/i })
    await button.scrollIntoViewIfNeeded()
    await button.click()
    await expect(button).toContainText('✓')
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toMatch(/#builds$/)
  })
})

test('the mobile drawer can open quick jump', async ({ page }) => {
  await open(page, 320, 568)
  await page.getByRole('button', { name: 'Open menu' }).click()
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' })
  await expect(drawer.getByRole('button', { name: /Quick jump/i })).toBeVisible()
  await drawer.getByRole('button', { name: /Quick jump/i }).click()
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible()
})

test('hero CTA still scrolls to builds', async ({ page }) => {
  await open(page, 1440)

  const builds = page.locator('#builds')
  await expect(builds).not.toBeInViewport()
  await page.getByRole('link', { name: /See latest builds/i }).click()
  await expect(builds).toBeInViewport()
  await expect(page).toHaveURL(/#builds$/)
})

test('a project card opens its labelled dialog from the keyboard', async ({ page }) => {
  await open(page, 1440)
  const card = page.locator('#work article').first()
  await card.scrollIntoViewIfNeeded()
  const title = (await card.locator('h3').first().innerText()).trim()

  await card.focus()
  await page.keyboard.press('Enter')

  // A non-empty accessible name comes from aria-labelledby on the modal.
  const dialog = page.getByRole('dialog', { name: /.+/ })
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  await expect(dialog).toContainText(title)
  await expect
    .poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')))
    .toBe(true)

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(card).toBeFocused()
})

test('hero ASCII letters are settled under reduced motion', async ({ page }) => {
  await open(page, 1440)
  const letters = page.locator('#home .ascii.flex').first().locator(':scope > span')
  expect(await letters.count()).toBeGreaterThan(1)
  // The last staggered letter must not be left hidden by its animation delay.
  await expect(letters.last()).toHaveCSS('opacity', '1')
})

test('back-to-top FAB clears Journey notes at 320px', async ({ page }) => {
  await open(page, 320)
  const fab = page.locator('footer button[aria-label="Back to top"]')
  await expect(fab).toHaveCount(1)

  const offsets = await fab.evaluate((el) => {
    const s = getComputedStyle(el)
    return { bottom: parseFloat(s.bottom), right: parseFloat(s.right) }
  })
  expect(offsets.bottom, 'bottom inset includes the safe area').toBeGreaterThanOrEqual(24)
  expect(offsets.right, 'right inset includes the safe area').toBeGreaterThanOrEqual(24)

  // Park a notes toggle in the FAB's bottom-right corner, where they used to collide.
  const toggle = page.locator('#journey button[aria-controls^="journey-notes-"]').first()
  await expect(toggle).toBeVisible()
  await toggle.evaluate((el) => el.scrollIntoView({ block: 'end', inline: 'nearest' }))
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(900)

  const [fabBox, toggleBox] = await Promise.all([fab.boundingBox(), toggle.boundingBox()])
  await expect
    .poll(() =>
      fab.evaluate((el) => {
        const opacity = Number(getComputedStyle(el).opacity)
        return opacity === 0 || opacity === 1
      })
    )
    .toBe(true)
  const fabState = await fab.evaluate((el) => {
    const s = getComputedStyle(el)
    return { opacity: Number(s.opacity), pointerEvents: s.pointerEvents }
  })
  // A FAB that is hidden at this scroll position cannot cover the toggle.
  const covers = !!(
    fabBox &&
    toggleBox &&
    fabState.opacity > 0 &&
    fabState.pointerEvents !== 'none' &&
    fabBox.x < toggleBox.x + toggleBox.width &&
    fabBox.x + fabBox.width > toggleBox.x &&
    fabBox.y < toggleBox.y + toggleBox.height &&
    fabBox.y + fabBox.height > toggleBox.y
  )
  expect(covers, 'FAB does not cover a Journey notes toggle').toBe(false)
})

test.describe('contact copy email', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('copy-email button exposes an aria-live status', async ({ page }) => {
    await open(page, 1440)
    const button = page
      .locator('#contact button')
      .filter({ hasText: 'chavansrikar@gmail.com' })
      .first()
    await expect(button).toBeVisible()
    await button.scrollIntoViewIfNeeded()
    await button.click()

    // Scoped to the email card so the section header's own live region is ignored.
    const status = page
      .locator('#contact [aria-live]:not([aria-live="off"]), #contact [role="status"]')
      .filter({ hasText: /copied|copy/i })
    await expect(status.first()).toHaveText(/copied|copy/i)
  })
})

// ---------------------------------------------------------------------------
// Guards for the "simple and clear" redesign.
//
// These tests intentionally assert on computed styles and geometry rather than
// pixel-perfect values, so they keep working while spacing/animation details
// change. They only fail on structural problems: clamped or clipped copy,
// genuinely overlapping text blocks, and collapsed journey notes on mobile.
// ---------------------------------------------------------------------------

/** Walk the whole document so lazy sections mount and in-view reveals settle. */
async function settleReveals(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7))
    const bottom = document.documentElement.scrollHeight
    for (let y = 0; y <= bottom; y += step) {
      window.scrollTo(0, y)
      await new Promise<void>((resolve) => setTimeout(resolve, 120))
    }
    window.scrollTo(0, 0)
  })
  // Reveal transitions can have staggered delays; give them time to finish.
  await page.waitForTimeout(1500)
}

/** Elements that are decorative or deliberately scrollable are not prose. */
const DECORATIVE =
  'pre, .ascii, .no-scrollbar, .overflow-x-auto, .sr-only, [aria-hidden="true"], [hidden], script, style'

// Meaningful text nodes called out in the redesign brief: section headings,
// paragraphs, card descriptions, list items and journey notes entries.
const MEANINGFUL_TEXT = 'h1, h2, h3, h4, p, li'

for (const width of [320, 1440]) {
  test(`all meaningful text is fully visible at ${width}px`, async ({ page }) => {
    await open(page, width)
    await settleReveals(page)

    const problems = await page.evaluate(
      ({ decorative, meaningful }) => {
        const issues: string[] = []
        const label = (el: Element) => {
          const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48)
          return `<${el.tagName.toLowerCase()}> "${text}"`
        }

        for (const el of document.querySelectorAll<HTMLElement>('main *, footer *')) {
          if (el.closest(decorative)) continue
          if (!(el.textContent || '').trim()) continue
          const style = getComputedStyle(el)
          if (style.display === 'none' || style.visibility === 'hidden') continue
          if (el.getClientRects().length === 0) continue

          // Tailwind's line-clamp-* sets -webkit-line-clamp to a positive number.
          const clamp = style.getPropertyValue('-webkit-line-clamp').trim()
          if (clamp && clamp !== 'none' && Number.parseInt(clamp, 10) > 0) {
            issues.push(`line-clamp:${clamp} on ${label(el)}`)
          }

          if (!el.matches(meaningful)) continue

          // A text box that hides its own overflow while its content is taller.
          const hidesVertical =
            style.overflowY === 'hidden' || style.overflowY === 'clip'
          if (
            hidesVertical &&
            el.clientHeight > 0 &&
            el.scrollHeight > el.clientHeight + 2
          ) {
            issues.push(
              `clipped by overflow:hidden (${el.scrollHeight} > ${el.clientHeight}) on ${label(el)}`
            )
          }

          // Also catch a clipping wrapper (e.g. a masked reveal) that cuts the
          // text box itself. Small rounding differences are tolerated.
          const box = el.getBoundingClientRect()
          let ancestor = el.parentElement
          while (ancestor && ancestor !== document.body) {
            const ancestorStyle = getComputedStyle(ancestor)
            const clips =
              ancestorStyle.overflowY === 'hidden' || ancestorStyle.overflowY === 'clip'
            if (clips && !ancestor.matches(decorative)) {
              const parentBox = ancestor.getBoundingClientRect()
              if (box.bottom > parentBox.bottom + 6 || box.top < parentBox.top - 6) {
                issues.push(
                  `clipped by <${ancestor.tagName.toLowerCase()}> overflow:hidden on ${label(el)}`
                )
                break
              }
            }
            ancestor = ancestor.parentElement
          }
        }
        return issues
      },
      { decorative: DECORATIVE, meaningful: MEANINGFUL_TEXT }
    )

    expect(problems, `no clamped or clipped text at ${width}px`).toEqual([])
  })

  test(`text blocks do not overlap at ${width}px`, async ({ page }) => {
    await open(page, width)
    await settleReveals(page)

    const problems = await page.evaluate((decorative) => {
      // A representative cross-section: hero copy, section/card headings,
      // card descriptions and footer copy.
      const selector = 'main h1, main h2, main h3, main p, footer p'
      const blocks = [...document.querySelectorAll<HTMLElement>(selector)]
        .filter((el) => !el.closest(decorative))
        .filter((el) => (el.textContent || '').trim())
        .filter((el) => {
          const style = getComputedStyle(el)
          return (
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            el.getClientRects().length > 0
          )
        })
        .map((el) => ({ el, box: el.getBoundingClientRect() }))

      const issues: string[] = []
      const snippet = (el: Element) =>
        (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 36)
      // Allow small tolerance for sub-pixel line box rounding; nested text
      // (a heading containing a highlighted span, etc.) is not a collision.
      const tolerance = 8

      for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
          const a = blocks[i]
          const b = blocks[j]
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue

          const overlapX = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left)
          const overlapY = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top)
          if (overlapX > tolerance && overlapY > tolerance) {
            issues.push(
              `"${snippet(a.el)}" overlaps "${snippet(b.el)}" by ` +
                `${Math.round(overlapX)}x${Math.round(overlapY)}px`
            )
          }
        }
      }
      return issues
    }, DECORATIVE)

    expect(problems, `distinct text blocks do not overlap at ${width}px`).toEqual([])
  })
}

test('journey notes are open by default on mobile and collapse on click', async ({ page }) => {
  await open(page, 320)
  await page.locator('#journey').scrollIntoViewIfNeeded()

  // The first timeline toggle is in its default (untouched) state.
  const toggle = page.locator('#journey button[aria-controls^="journey-notes-"]').first()
  await expect(toggle).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')

  const id = await toggle.getAttribute('aria-controls')
  expect(id, 'notes toggle points at a list').toBeTruthy()
  const notes = page.locator(`[id="${id}"]`)
  await expect(notes).toBeVisible()
  await expect(notes.locator('li').first()).toBeVisible()
  expect((await notes.locator('li').first().innerText()).trim().length).toBeGreaterThan(0)

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  // Accept either display:none or a collapsed (zero-height) container so an
  // animated collapse does not make the check brittle.
  await expect
    .poll(async () => {
      const visible = await notes.isVisible()
      const box = await notes.boundingBox()
      return !visible || (box?.height ?? 0) <= 2
    })
    .toBe(true)
})

// ---------------------------------------------------------------------------
// Static section rails: the dividers and keyword strip must be still content,
// not scrolling marquees, while keeping their labels and narrow-screen layout.
// ---------------------------------------------------------------------------

test('desktop section dividers are static and still labelled', async ({ page }) => {
  await open(page, 1440)

  const dividers = page.getByTestId('section-divider')
  expect(await dividers.count(), 'at least nine section dividers').toBeGreaterThanOrEqual(9)

  // Check the roots and their contents: no animated layer may remain inside.
  const animated = await dividers.evaluateAll((roots) =>
    roots
      .flatMap((root) => [root, ...root.querySelectorAll('*')])
      .filter((node) => getComputedStyle(node).animationName !== 'none')
      .map((node) => `${node.tagName.toLowerCase()}.${String(node.className)}`)
  )
  expect(animated, 'dividers have no CSS animation').toEqual([])

  await expect(dividers.filter({ hasText: '[ 09 / JOURNEY ]' })).toHaveCount(1)
})

test('keyword strip is static and lists key skills', async ({ page }) => {
  await open(page, 1440)

  const strip = page.getByTestId('keyword-strip')
  await expect(strip).toHaveCount(1)
  await expect(strip).toBeVisible()
  for (const word of ['Python', 'TypeScript', 'OpenCV', 'Pandas']) {
    await expect(strip, `keyword strip includes ${word}`).toContainText(word)
  }

  const animated = await strip.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter((node) => getComputedStyle(node).animationName !== 'none')
      .map((node) => `${node.tagName.toLowerCase()}.${String(node.className)}`)
  )
  expect(animated, 'keyword strip has no CSS animation').toEqual([])
})

test('static rails do not create horizontal overflow at 320px', async ({ page }) => {
  await open(page, 320)

  const dividers = page.getByTestId('section-divider')
  await expect(page.getByTestId('keyword-strip')).toBeVisible()
  expect(await dividers.count(), 'dividers remain mounted on phones').toBeGreaterThanOrEqual(9)

  const layout = await page.evaluate(() => {
    const rails = document.querySelectorAll<HTMLElement>(
      '[data-testid="section-divider"], [data-testid="keyword-strip"]'
    )
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      protruding: [...rails]
        .filter((rail) => rail.getBoundingClientRect().right > window.innerWidth + 1)
        .map((rail) => rail.dataset.testid ?? rail.tagName),
    }
  })
  expect(layout.scrollWidth, 'no page-level overflow at 320px').toBeLessThanOrEqual(
    layout.innerWidth
  )
  expect(layout.protruding, 'rails stay inside the viewport').toEqual([])
})

// ---------------------------------------------------------------------------
// Kept Hover Lab picks: split-letter card titles (#13), the hover-speed ticker
// (#16) and the contact RGB glitch (#20), plus reduced-motion fallbacks.
// ---------------------------------------------------------------------------

const readSplitLetter = (letter: Locator) =>
  letter.evaluate((el) => {
    const style = getComputedStyle(el)
    return {
      transform: style.transform,
      color: style.color,
      delay: style.transitionDelay,
      duration: style.transitionDuration,
    }
  })

test('split-letter card titles lift on build hover and project focus, then settle', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 1440)

  const buildCard = page.locator('#builds article').first()
  await buildCard.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.mouse.move(5, 5)
  const buildLetters = buildCard.locator('.split-letter')
  expect(await buildLetters.count(), 'build title split into letters').toBeGreaterThan(3)

  // Each letter waits its own beat, so the stagger reads left to right.
  const first = await readSplitLetter(buildLetters.nth(0))
  const second = await readSplitLetter(buildLetters.nth(1))
  const third = await readSplitLetter(buildLetters.nth(2))
  expect(first.delay).toBe('0s')
  expect(second.delay).not.toBe(first.delay)
  expect(third.delay).not.toBe(second.delay)
  expect(first.transform).toBe('none')
  expect(first.color).toBe('rgb(17, 17, 17)')

  await buildCard.hover()
  await expect
    .poll(() => buildLetters.first().evaluate((el) => getComputedStyle(el).color))
    .toBe('rgb(226, 70, 47)')
  await expect
    .poll(() => buildLetters.first().evaluate((el) => getComputedStyle(el).transform))
    .not.toBe('none')
  await expect(buildCard.locator('h3')).toHaveAttribute('aria-label', /.+/)

  await page.mouse.move(5, 5)
  await expect
    .poll(() => buildLetters.first().evaluate((el) => getComputedStyle(el).color))
    .toBe('rgb(17, 17, 17)')
  await expect
    .poll(() => buildLetters.first().evaluate((el) => getComputedStyle(el).transform))
    .toBe('none')

  // Keyboard focus on a project card triggers the same per-letter stagger.
  const projectCard = page.locator('#work article[data-project-card]').first()
  await projectCard.evaluate((el) =>
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
  )
  const projectLetters = projectCard.locator('.split-letter')
  expect(await projectLetters.count(), 'project title split into letters').toBeGreaterThan(3)
  await projectCard.focus()
  await expect
    .poll(() => projectLetters.first().evaluate((el) => getComputedStyle(el).color))
    .toBe('rgb(226, 70, 47)')
  await expect
    .poll(() => projectLetters.first().evaluate((el) => getComputedStyle(el).transform))
    .not.toBe('none')

  await projectCard.evaluate((el) => (el as HTMLElement).blur())
  await expect
    .poll(() => projectLetters.first().evaluate((el) => getComputedStyle(el).color))
    .toBe('rgb(17, 17, 17)')
  await expect
    .poll(() => projectLetters.first().evaluate((el) => getComputedStyle(el).transform))
    .toBe('none')
})

test('hover ticker drifts slowly and accelerates under the pointer without CSS animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 1440)

  const marquee = page.getByTestId('hover-marquee')
  const track = page.getByTestId('hover-marquee-track')
  await expect(marquee).toHaveAttribute('aria-hidden', 'true')
  await expect(track).toBeVisible()
  await marquee.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.mouse.move(5, 5)
  await page.waitForTimeout(400)

  // The ticker is driven by rAF and carries no CSS keyframe animation.
  const animated = await marquee.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter((node) => getComputedStyle(node).animationName !== 'none')
      .map((node) => `${node.tagName.toLowerCase()}.${String(node.className)}`)
  )
  expect(animated, 'ticker has no CSS animation').toEqual([])

  // Two identical copies keep the loop seamless.
  expect(await track.evaluate((el) => el.children.length)).toBe(2)

  const readTrack = () =>
    track.evaluate((el) => {
      const transform = getComputedStyle(el).transform
      const x = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41
      return { x, half: el.scrollWidth / 2 }
    })
  const travel = async (ms: number) => {
    const start = await readTrack()
    await page.waitForTimeout(ms)
    const end = await readTrack()
    const delta = start.x - end.x
    return start.half > 0 ? ((delta % start.half) + start.half) % start.half : Math.abs(delta)
  }

  const idleTravel = await travel(400)
  expect(idleTravel).toBeGreaterThan(2)

  const box = (await marquee.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(500)
  const hoverTravel = await travel(400)
  expect(hoverTravel).toBeGreaterThan(idleTravel * 1.8)
  expect(hoverTravel).toBeGreaterThan(20)
  await page.mouse.move(5, 5)
})

test('contact heading glitches in RGB on hover and keyboard focus, then rests', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page, 1440)

  const heading = page.locator('#contact h2')
  const word = page.getByTestId('glitch-word')
  await heading.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.mouse.move(5, 5)
  await expect(word).toHaveText("Let's build it.")

  const readGlitch = () =>
    word.evaluate((el) => {
      const before = getComputedStyle(el, '::before')
      const after = getComputedStyle(el, '::after')
      return {
        beforeName: before.animationName,
        afterName: after.animationName,
        beforeOpacity: Number(before.opacity),
        afterOpacity: Number(after.opacity),
        beforeColor: before.color,
        afterColor: after.color,
        beforeContent: before.content,
        shadow: getComputedStyle(el).textShadow,
      }
    })

  // Rest state: the coral and cyan slices exist but stay hidden.
  const rest = await readGlitch()
  expect(rest.beforeOpacity).toBe(0)
  expect(rest.afterOpacity).toBe(0)
  expect(rest.beforeName).toBe('none')
  expect(rest.afterName).toBe('none')
  expect(rest.beforeContent).toContain('build it')
  expect(rest.beforeColor).toBe('rgb(226, 70, 47)')
  expect(rest.afterColor).toBe('rgb(70, 215, 226)')
  expect(rest.shadow).not.toContain('rgb(226, 70, 47)')

  await heading.hover()
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::before').animationName))
    .toBe('glitch-slice-a')
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::after').animationName))
    .toBe('glitch-slice-b')
  const hovered = await readGlitch()
  expect(hovered.beforeOpacity).toBeGreaterThan(0.5)
  expect(hovered.afterOpacity).toBeGreaterThan(0.5)
  expect(hovered.shadow).toContain('rgb(226, 70, 47)')
  expect(hovered.shadow).toContain('rgb(70, 215, 226)')

  await page.mouse.move(5, 5)
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::before').opacity))
    .toBe('0')
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::before').animationName))
    .toBe('none')

  // Keyboard focus on the Contact copy-link control powers the same slices
  // through the header's :has(:focus-visible) trigger.
  const copyButton = page.getByRole('button', { name: 'Copy link to Contact section' })
  await copyButton.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  expect(await copyButton.evaluate((el) => el.matches(':focus-visible'))).toBe(true)
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::before').animationName))
    .toBe('glitch-slice-a')
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::after').animationName))
    .toBe('glitch-slice-b')
  const focused = await readGlitch()
  expect(focused.beforeOpacity).toBeGreaterThan(0.5)
  expect(focused.shadow).toContain('rgb(226, 70, 47)')

  await copyButton.evaluate((el) => (el as HTMLElement).blur())
  await expect
    .poll(() => word.evaluate((el) => getComputedStyle(el, '::before').opacity))
    .toBe('0')
})

test('kept hover effects stay still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, 1440)

  // #13: hovering a build card leaves title letters unshifted and ink-coloured.
  const buildCard = page.locator('#builds article').first()
  await buildCard.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.mouse.move(5, 5)
  const buildLetters = buildCard.locator('.split-letter')
  await buildCard.hover()
  await page.waitForTimeout(200)
  const letter = await readSplitLetter(buildLetters.first())
  expect(letter.transform).toBe('none')
  expect(letter.color).toBe('rgb(17, 17, 17)')
  expect(parseFloat(letter.duration)).toBeLessThan(0.001)

  // #16: the ticker stays parked and runs no CSS animation even while hovered.
  const marquee = page.getByTestId('hover-marquee')
  const track = page.getByTestId('hover-marquee-track')
  await marquee.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.mouse.move(5, 5)
  const readX = () =>
    track.evaluate((el) => {
      const transform = getComputedStyle(el).transform
      return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41
    })
  const startX = await readX()
  expect(startX).toBe(0)
  await page.waitForTimeout(350)
  expect(await readX()).toBe(startX)
  const box = (await marquee.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(350)
  expect(await readX()).toBe(startX)
  const animated = await marquee.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter((node) => getComputedStyle(node).animationName !== 'none')
      .map((node) => node.tagName)
  )
  expect(animated, 'ticker has no CSS animation').toEqual([])

  // #20: hover and keyboard focus draw no glitch slices or RGB shadow.
  const heading = page.locator('#contact h2')
  const word = page.getByTestId('glitch-word')
  await heading.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.mouse.move(5, 5)
  await heading.hover()
  await page.waitForTimeout(120)
  const glitch = await word.evaluate((el) => ({
    beforeOpacity: Number(getComputedStyle(el, '::before').opacity),
    afterOpacity: Number(getComputedStyle(el, '::after').opacity),
    beforeName: getComputedStyle(el, '::before').animationName,
    afterName: getComputedStyle(el, '::after').animationName,
    shadow: getComputedStyle(el).textShadow,
  }))
  expect(glitch.beforeOpacity).toBe(0)
  expect(glitch.afterOpacity).toBe(0)
  expect(glitch.beforeName).toBe('none')
  expect(glitch.afterName).toBe('none')
  expect(glitch.shadow).toBe('none')

  const copyButton = page.getByRole('button', { name: 'Copy link to Contact section' })
  await page.mouse.move(5, 5)
  await copyButton.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  expect(await copyButton.evaluate((el) => el.matches(':focus-visible'))).toBe(true)
  const focused = await word.evaluate((el) => ({
    beforeOpacity: Number(getComputedStyle(el, '::before').opacity),
    shadow: getComputedStyle(el).textShadow,
  }))
  expect(focused.beforeOpacity).toBe(0)
  expect(focused.shadow).toBe('none')
})

// ---------------------------------------------------------------------------
// Footer redesign: section Navigate items are real, boxed anchors inside a
// labelled nav; the mobile footer stays one column and off the overflow axis.
// Geometry assertions allow sub-pixel rounding but not structural breakage.
// ---------------------------------------------------------------------------

const FOOTER_NAV_NAME = 'Footer navigation'
const FOOTER_SECTIONS = [
  'About',
  'Builds',
  'Skills',
  'Work',
  'Journey',
  'Posts',
  'GitHub',
  'Contact',
] as const

/** Scroll the footer into layout and return its section anchors. */
async function footerSectionLinks(page: Page) {
  await page.locator('footer').scrollIntoViewIfNeeded()
  const nav = page.getByRole('navigation', { name: FOOTER_NAV_NAME })
  await expect(nav).toBeVisible()
  return nav.locator('a[href^="#"]')
}

for (const width of [320, 1440]) {
  test(`footer Navigate items are boxed section anchors at ${width}px`, async ({ page }) => {
    await open(page, width)
    const links = await footerSectionLinks(page)

    const items = await links.evaluateAll((els) =>
      els.map((el) => {
        const style = getComputedStyle(el)
        const edges: ReadonlyArray<readonly [number, string]> = [
          [parseFloat(style.borderTopWidth), style.borderTopStyle],
          [parseFloat(style.borderRightWidth), style.borderRightStyle],
          [parseFloat(style.borderBottomWidth), style.borderBottomStyle],
          [parseFloat(style.borderLeftWidth), style.borderLeftStyle],
        ]
        return {
          text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
          href: (el.getAttribute('href') ?? '').trim(),
          minHeight: Number.isFinite(parseFloat(style.minHeight))
            ? parseFloat(style.minHeight)
            : 0,
          // A border only counts when it is actually painted.
          border: Math.max(
            ...edges.map(([size, kind]) =>
              kind === 'none' || kind === 'hidden' || !Number.isFinite(size) ? 0 : size
            )
          ),
          height: el.getBoundingClientRect().height,
        }
      })
    )

    expect(items.length, `at least eight footer section links at ${width}px`).toBeGreaterThanOrEqual(
      8
    )
    for (const item of items) {
      expect(item.href, 'section link uses a fragment href').toMatch(/^#[\w-]+$/)
      expect(item.minHeight, `min-height of "${item.text}"`).toBeGreaterThanOrEqual(40)
      expect(item.border, `visible border of "${item.text}"`).toBeGreaterThanOrEqual(1)
      expect(item.height, `laid-out height of "${item.text}"`).toBeGreaterThan(0)
    }
    for (const label of FOOTER_SECTIONS) {
      const item = items.find((it) => it.text.toLowerCase().includes(label.toLowerCase()))
      expect(item, `footer Navigate includes "${label}"`).toBeDefined()
      expect(item?.href, `"${label}" jumps to its section`).toBe(`#${label.toLowerCase()}`)
    }
  })
}

test('footer Navigate links do not overlap at 320px', async ({ page }) => {
  await open(page, 320)
  const links = await footerSectionLinks(page)

  const boxes = await links.evaluateAll((els) =>
    els
      .map((el) => {
        const rect = el.getBoundingClientRect()
        return {
          text: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 24),
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        }
      })
      .filter((box) => box.right > box.left && box.bottom > box.top)
  )
  expect(boxes.length, 'distinct anchors to compare').toBeGreaterThanOrEqual(8)

  const overlaps: string[] = []
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]
      const b = boxes[j]
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      // Tolerate sub-pixel box rounding, not real collisions.
      if (overlapX > 1 && overlapY > 1) {
        overlaps.push(
          `"${a.text}" overlaps "${b.text}" by ${Math.round(overlapX)}x${Math.round(overlapY)}px`
        )
      }
    }
  }
  expect(overlaps, 'footer nav links are separated').toEqual([])
})

test('footer is one column and adds no horizontal overflow at 320px', async ({ page }) => {
  await open(page, 320)
  await page.locator('footer').scrollIntoViewIfNeeded()

  const layout = await page.evaluate(() => {
    const nav = [...document.querySelectorAll('nav')].find(
      (el) => (el.getAttribute('aria-label') ?? '').trim().toLowerCase() === 'footer navigation'
    )
    // The brand / Navigate / Elsewhere blocks share one grid; on phones it is
    // a single column, so their boxes stack instead of sitting side by side.
    const grid = nav?.parentElement?.parentElement
    const sections = grid
      ? [...grid.children].map((el) => {
          const rect = el.getBoundingClientRect()
          return { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width }
        })
      : []
    const footer = document.querySelector('footer')
    return {
      sectionCount: sections.filter((box) => box.width > 0).length,
      sections,
      footerRight: footer?.getBoundingClientRect().right ?? 0,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }
  })

  expect(layout.sectionCount, 'footer sections are still mounted').toBeGreaterThanOrEqual(3)
  expect(layout.scrollWidth, 'page-level overflow with the footer present').toBeLessThanOrEqual(
    layout.innerWidth
  )
  expect(layout.footerRight, 'footer stays inside the viewport').toBeLessThanOrEqual(
    layout.innerWidth + 1
  )

  const stacked = layout.sections.filter((box) => box.width > 0).sort((a, b) => a.top - b.top)
  const lefts = stacked.map((box) => box.left)
  expect(Math.max(...lefts) - Math.min(...lefts), 'one column on phones').toBeLessThanOrEqual(4)
  for (let i = 1; i < stacked.length; i++) {
    expect(stacked[i].top, 'footer sections stack vertically').toBeGreaterThanOrEqual(
      stacked[i - 1].bottom - 2
    )
  }
})

test('head declares a cream light theme, canonical URL and Person JSON-LD', async ({ page }) => {
  const response = await page.request.get('/')
  expect(response.ok(), 'index.html is served').toBe(true)
  const html = await response.text()

  // Parse the raw response so attribute order, quoting and whitespace do not
  // matter, and so this checks the document head rather than hydrated DOM.
  const head = await page.evaluate((markup) => {
    const doc = new DOMParser().parseFromString(markup, 'text/html')
    const metaContent = (name: string) =>
      [...doc.querySelectorAll('meta')]
        .find((el) => (el.getAttribute('name') ?? '').trim().toLowerCase() === name)
        ?.getAttribute('content') ?? ''
    const canonical = [...doc.querySelectorAll('link')]
      .find((el) =>
        (el.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes('canonical')
      )
      ?.getAttribute('href') ?? ''
    const hasPerson = [...doc.querySelectorAll('script[type="application/ld+json"]')].some(
      (el) => {
        try {
          const raw = (el.textContent ?? '')
            .replace(/^\s*<!--[\s\S]*?-->/, '')
            .replace(/,\s*([}\]])/g, '$1')
          const data = JSON.parse(raw)
          const types = Array.isArray(data?.['@type']) ? data['@type'] : [data?.['@type']]
          return types.some(
            (type: unknown) => typeof type === 'string' && type.toLowerCase() === 'person'
          )
        } catch {
          return false
        }
      }
    )
    return {
      theme: metaContent('theme-color').trim(),
      scheme: metaContent('color-scheme').trim(),
      canonical: canonical.trim(),
      hasPerson,
    }
  }, html)

  // Accept #rgb, #rrggbb or rgb()/rgba(), with slack for near-cream variants.
  const hex = head.theme.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i)
  const expanded = hex
    ? hex[1].length === 3
      ? [...hex[1]].map((digit) => digit + digit).join('')
      : hex[1]
    : ''
  const pairs = expanded.match(/.{2}/g) ?? []
  const channels = hex
    ? pairs.map((pair) => Number.parseInt(pair, 16))
    : (head.theme.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
  expect(channels.length, 'theme-color is a colour value').toBe(3)
  const cream = [246, 243, 231]
  cream.forEach((value, i) => {
    expect(Math.abs(channels[i] - value), 'theme-color is cream').toBeLessThanOrEqual(12)
  })
  expect(head.scheme.toLowerCase(), 'color-scheme includes light').toContain('light')
  expect(head.canonical, 'canonical URL is absolute').toMatch(/^https?:\/\/\S+$/)
  expect(head.hasPerson, 'Person JSON-LD script').toBe(true)
})

// ---------------------------------------------------------------------------
// Metadata / SEO fixes: crawlable navbar links, accessible contact errors,
// collision-free footer FAB and no leftover phosphor-green ink.
// ---------------------------------------------------------------------------

test('primary navbar links are anchors with fragment hrefs that update the hash', async ({
  page,
}) => {
  await open(page, 1440)
  const links = page.locator('header nav ul a[href^="#"]')
  const items = await links.evaluateAll((els) =>
    els.map((el) => ({
      tag: el.tagName,
      href: (el.getAttribute('href') ?? '').trim(),
    }))
  )
  expect(items.length, 'at least nine primary navbar links').toBeGreaterThanOrEqual(9)
  for (const item of items) {
    expect(item.tag, 'navbar link is a real anchor').toBe('A')
    expect(item.href, 'navbar link targets a section').toMatch(/^#[\w-]+$/)
  }

  const about = page.locator('header nav ul a[href="#about"]').first()
  await expect(about).toBeVisible()
  await about.click()
  await expect(page).toHaveURL(/#about$/)
})

test('footer back-to-top button does not cover copyright or status text at 375px', async ({
  page,
}) => {
  await open(page, 375)
  const fab = page.locator('footer button[aria-label="Back to top"]')
  await expect(fab).toHaveCount(1)
  await page.locator('footer').scrollIntoViewIfNeeded()
  await expect
    .poll(() => fab.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBe(1)

  const layout = await page.evaluate(() => {
    const button = document.querySelector<HTMLElement>('footer button[aria-label="Back to top"]')!
    const box = button.getBoundingClientRect()
    const blocks = [...document.querySelectorAll<HTMLElement>('footer p, footer span')]
      .filter((el) => /©|made in bhongir|coffee/i.test(el.textContent ?? ''))
      .filter((el) => !button.contains(el) && el.getClientRects().length > 0)
      .map((el) => {
        const rect = el.getBoundingClientRect()
        return {
          text: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 48),
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        }
      })
    return {
      fab: { left: box.left, right: box.right, top: box.top, bottom: box.bottom },
      blocks,
    }
  })

  expect(layout.fab, 'back-to-top button is rendered').toBeTruthy()
  expect(layout.blocks.length, 'copyright and status text is present').toBeGreaterThanOrEqual(2)
  const fabBox = layout.fab
  for (const block of layout.blocks) {
    const overlapX = Math.min(fabBox.right, block.right) - Math.max(fabBox.left, block.left)
    const overlapY = Math.min(fabBox.bottom, block.bottom) - Math.max(fabBox.top, block.top)
    expect(
      overlapX > 1 && overlapY > 1,
      `"${block.text}" is clear of the back-to-top button`
    ).toBe(false)
  }
})

test('empty contact submit exposes role=alert errors and marks fields invalid', async ({
  page,
}) => {
  await open(page, 390)
  const form = page.locator('#contact form')
  await form.scrollIntoViewIfNeeded()
  await form.getByRole('button', { name: /send message/i }).click()

  const alerts = form.locator('[role="alert"]')
  expect(await alerts.count(), 'one alert per empty field').toBeGreaterThanOrEqual(3)
  await expect(alerts.first()).toBeVisible()

  const fields = await form.locator('input, textarea').evaluateAll((els) =>
    els.map((el) => {
      const id = (el.getAttribute('aria-describedby') ?? '').trim()
      const described = id ? document.getElementById(id) : null
      return {
        invalid: el.getAttribute('aria-invalid'),
        describedBy: id,
        role: described?.getAttribute('role') ?? '',
        message: (described?.textContent ?? '').trim(),
      }
    })
  )
  expect(fields.length, 'name, email and message fields').toBeGreaterThanOrEqual(3)
  for (const field of fields) {
    expect(field.invalid, 'empty field is marked invalid').toBe('true')
    expect(field.describedBy, 'field points at its error').not.toBe('')
    expect(field.role, 'error is announced as an alert').toBe('alert')
    expect(field.message.length, 'error text is present').toBeGreaterThan(0)
  }
})

test('no legacy phosphor-green token remains in computed styles', async ({ page }) => {
  await open(page, 1440)
  await settleReveals(page)

  const legacy = await page.evaluate(() => {
    const hits: string[] = []
    const legacyToken = /#74ffb0|rgba?\(\s*116[\s,]+255[\s,]+176\b/i
    const scan = (label: string, style: CSSStyleDeclaration) => {
      for (let i = 0; i < style.length; i++) {
        const property = style[i]
        if (legacyToken.test(style.getPropertyValue(property))) hits.push(`${label} ${property}`)
      }
    }
    for (const el of document.querySelectorAll('*')) {
      const label = el.tagName.toLowerCase()
      scan(label, getComputedStyle(el))
      for (const pseudo of ['::before', '::after']) {
        const style = getComputedStyle(el, pseudo)
        if (style.content !== 'none' && style.content !== 'normal') scan(`${label}${pseudo}`, style)
      }
    }
    return hits
  })
  expect(legacy, 'rgb(116, 255, 176) is absent from rendered styles').toEqual([])
})

test('theme switcher toggles paper and terminal and persists the choice', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.removeItem('portfolio-theme'))
  await open(page, 1440)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  const toggle = page.getByRole('button', { name: /theme/i }).first()
  await expect(toggle).toBeVisible()
  await expect(toggle.locator('svg'), 'theme switch uses a moon/sun icon, not a glyph').toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Open command palette' }).locator('svg')).toHaveCount(1)

  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal')
  expect(await page.evaluate(() => localStorage.getItem('portfolio-theme'))).toBe('terminal')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal')
  await page.getByRole('button', { name: /theme/i }).first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
})

test('impact section showcases verified achievements without overflow', async ({ page }) => {
  await open(page, 320)
  const impact = page.locator('#impact')
  await expect(impact).toBeVisible()
  await expect(impact).toContainText('1st')
  await expect(impact).toContainText('8 / 13')
  await expect(impact).toContainText('83%')
  await expect(impact).toContainText('NASA Space Apps 2026')
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  expect(fits).toBe(true)
})

test('edit overlay is absent on normal visits', async ({ page }) => {
  await open(page, 1440)
  await expect(page.locator('[data-edit-ui]')).toHaveCount(0)
})

test('edit mode explains every feature and persists inline text edits', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?edit')
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#contact')).toBeAttached()
  await expect(page.locator('[data-edit-ui]').first()).toContainText('Edit mode')

  // Every annotated feature on the page has a note in the registry.
  const ids = await page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll('[data-annotate]')].map((el) =>
        el.getAttribute('data-annotate')
      ),
    ),
  ])
  expect(ids.length).toBeGreaterThan(25)
  for (const id of ids) {
    expect(annotationFor(id ?? ''), `${id} has a feature note`).toBeTruthy()
  }

  // Clicking the hero heading opens its note and makes the text editable.
  await page.locator('#home h1').click({ position: { x: 40, y: 30 } })
  const panel = page.locator('aside[data-edit-ui]')
  await expect(panel).toContainText('Hero — first impression')
  await expect(panel).toContainText('What this conveys')
  await expect(page.locator('#home [data-editing="true"]')).toHaveCount(1)

  // The direction textarea works without relying on contenteditable.
  const direction = 'Lead with shipping proof, then the role. Keep it to one clear sentence.'
  const noteBox = page.getByTestId('feature-direction')
  await noteBox.fill(direction)
  await expect(noteBox).toHaveValue(direction)
  const noteStore = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('portfolio-edit-feedback-v1') ?? '{}')
  )
  expect(noteStore.hero).toBe(direction)

  // Copy notes produces a Markdown summary ready to paste in chat.
  await page.getByRole('button', { name: 'Copy notes' }).click()
  await expect(page.locator('[data-edit-ui]').first()).toContainText('Copied notes')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('## Hero — first impression (`hero`)')
  expect(copied).toContain(direction)

  // Inline text editing still works alongside the note.
  await page.locator('#home h1').click({ position: { x: 40, y: 30 } })
  await expect(page.locator('#home [data-editing="true"]')).toHaveCount(1)
  await page.keyboard.press('Control+A')
  await page.keyboard.type('AI-Native Engineer Edited')
  await page.keyboard.press('Enter')
  await expect(page.locator('#home h1')).toHaveText('AI-Native Engineer Edited')
  await expect(panel).toContainText('Edited in this feature')

  const draft = await page.evaluate(() => localStorage.getItem('portfolio-edit-overrides-v1'))
  expect(draft).toContain('AI-Native Engineer Edited')

  // Export JSON carries both the text edit and the direction note.
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export JSON' }).click(),
  ])
  const exported = JSON.parse(readFileSync((await download.path()) ?? '', 'utf8'))
  expect(exported.features.hero.direction).toBe(direction)
  expect(
    Object.values(exported.features.hero.fields).some(
      (field) => (field as { text?: string }).text === 'AI-Native Engineer Edited'
    )
  ).toBe(true)

  // Both drafts are reapplied on the next visit.
  await page.reload()
  await expect(page.locator('#home h1')).toHaveText('AI-Native Engineer Edited')
  await page.locator('#home h1').click({ position: { x: 40, y: 30 } })
  await expect(page.getByTestId('feature-direction')).toHaveValue(direction)

  // Reset clears both text edits and notes and restores the original heading.
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('#home h1')).toContainText('AI-Native')
  expect(
    await page.evaluate(() => localStorage.getItem('portfolio-edit-feedback-v1'))
  ).toBeNull()
  expect(
    await page.evaluate(() => localStorage.getItem('portfolio-edit-overrides-v1'))
  ).toBeNull()

  await page.goto('/')
  await expect(page.locator('[data-edit-ui]')).toHaveCount(0)
})

// ---------------------------------------------------------------------------
// Share preview metadata and mobile responsiveness polish.
// ---------------------------------------------------------------------------

test('share preview metadata is complete and matches the 1200×630 card', async ({ page }) => {
  const response = await page.request.get('/')
  expect(response.ok(), 'index.html is served').toBe(true)
  const html = await response.text()
  expect(html, 'stale og-image references are gone').not.toContain('og-image')

  const meta = await page.evaluate((markup) => {
    const doc = new DOMParser().parseFromString(markup, 'text/html')
    const content = (selector: string) =>
      doc.querySelector(selector)?.getAttribute('content')?.trim() ?? ''
    return {
      description: content('meta[name="description"]'),
      ogDescription: content('meta[property="og:description"]'),
      twitterDescription: content('meta[name="twitter:description"]'),
      ogImage: content('meta[property="og:image"]'),
      ogImageSecure: content('meta[property="og:image:secure_url"]'),
      ogImageType: content('meta[property="og:image:type"]'),
      ogImageWidth: content('meta[property="og:image:width"]'),
      ogImageHeight: content('meta[property="og:image:height"]'),
      ogImageAlt: content('meta[property="og:image:alt"]'),
      twitterImage: content('meta[name="twitter:image"]'),
      twitterImageAlt: content('meta[name="twitter:image:alt"]'),
      twitterCard: content('meta[name="twitter:card"]'),
    }
  }, html)

  // One clear, complete sentence shared by every description slot.
  expect(meta.description.length).toBeGreaterThan(40)
  expect(meta.description.length).toBeLessThanOrEqual(125)
  expect(meta.ogDescription).toBe(meta.description)
  expect(meta.twitterDescription).toBe(meta.description)

  const cardUrl = 'https://chavansrikar.github.io/portfolio/og-card.jpg'
  expect(meta.ogImage).toBe(cardUrl)
  expect(meta.ogImageSecure).toBe(cardUrl)
  expect(meta.twitterImage).toBe(cardUrl)
  expect(meta.ogImageType).toBe('image/jpeg')
  expect(meta.ogImageWidth).toBe('1200')
  expect(meta.ogImageHeight).toBe('630')
  expect(meta.ogImageAlt.length).toBeGreaterThan(10)
  expect(meta.twitterImageAlt).toBe(meta.ogImageAlt)
  expect(meta.twitterCard).toBe('summary_large_image')

  // The card file itself is a real 1200×630 JPEG.
  const bytes = readFileSync('public/og-card.jpg')
  expect(bytes[0], 'JPEG start marker').toBe(0xff)
  expect(bytes[1], 'JPEG start marker').toBe(0xd8)
  let offset = 2
  let size: [number, number] | null = null
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1
      continue
    }
    const marker = bytes[offset + 1]
    if (marker >= 0xc0 && marker <= 0xc3) {
      size = [bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)]
      break
    }
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2
      continue
    }
    const length = bytes.readUInt16BE(offset + 2)
    if (length < 2) break
    offset += 2 + length
  }
  expect(size, 'og-card.jpg dimensions').toEqual([1200, 630])
})

test('mobile hero keeps the portrait and full pixel name on the first screen', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
  ] as const) {
    await open(page, width, height)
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
      const row = document.querySelector<HTMLElement>('#home .ascii.flex')
      const wrap = row?.parentElement
      const last = row?.lastElementChild
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        heading: rect('#home h1'),
        card: rect('#home [data-annotate="profile-card"]'),
        name: rect('#home [data-annotate="hero-name"]'),
        callout: rect('#home [data-annotate="hero-rustrush"]'),
        fits: !!(
          row &&
          wrap &&
          last &&
          last.getBoundingClientRect().right <= wrap.getBoundingClientRect().right + 0.5
        ),
      }
    })

    expect(geo.scrollWidth, `no overflow at ${width}px`).toBeLessThanOrEqual(geo.innerWidth)
    expect(geo.card, `portrait exists at ${width}px`).toBeTruthy()
    expect(geo.name, `name exists at ${width}px`).toBeTruthy()
    expect(geo.card!.top, `portrait starts on screen at ${width}px`).toBeGreaterThanOrEqual(0)
    expect(geo.card!.bottom, `portrait bottom is on screen at ${width}px`).toBeLessThanOrEqual(height)
    expect(geo.name!.top, `name starts on screen at ${width}px`).toBeGreaterThanOrEqual(0)
    expect(geo.name!.bottom, `name bottom is on screen at ${width}px`).toBeLessThanOrEqual(height)
    expect(geo.name!.width, `name scales to the column at ${width}px`).toBeGreaterThan(80)
    expect(geo.fits, `name fits its column at ${width}px`).toBe(true)
    // Compact two-column hero: the portrait sits beside the headline, lifted
    // so its top aligns with the headline instead of floating low in the hero.
    expect(
      geo.card!.left,
      `portrait sits in the right column at ${width}px`
    ).toBeGreaterThanOrEqual(geo.heading!.right - 1)
    expect(
      Math.abs(geo.card!.top - geo.heading!.top),
      `portrait top aligns with the headline at ${width}px`
    ).toBeLessThanOrEqual(4)

    // The space under the two-column block carries the RustRush callout.
    expect(geo.callout, `core project callout exists at ${width}px`).toBeTruthy()
    expect(geo.callout!.left, `callout stays on screen at ${width}px`).toBeGreaterThanOrEqual(0)
    expect(geo.callout!.right, `callout stays on screen at ${width}px`).toBeLessThanOrEqual(
      width + 1
    )
    expect(geo.callout!.top, `callout sits below the portrait block at ${width}px`).toBeGreaterThan(
      geo.name!.bottom
    )
    expect(
      geo.callout!.bottom,
      `callout fits on the first screen at ${width}px`
    ).toBeLessThanOrEqual(height)

    await expect(page.locator('#home [data-annotate="profile-card"]')).toBeVisible()
    await expect(page.locator('#home [data-annotate="hero-name"]')).toBeVisible()
    const callout = page.locator('#home [data-annotate="hero-rustrush"]')
    await expect(callout).toBeVisible()
    await expect(callout).toHaveAttribute('href', 'https://rust-power-showcase.vercel.app')
    await expect(callout).toContainText('RustRush 2.0')
    await expect(callout).toContainText(/Core project/i)
  }
})

/**
 * Walk every rendered text node and flag foreground/background pairs that
 * fall below 3.5:1. Deliberately quiet elements (cumulative opacity < 0.55),
 * disabled controls and screen-reader-only copy are skipped; pill overlays
 * that paint full-cover backgrounds are folded into the effective backdrop.
 */
async function terminalContrastIssues(page: Page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    const parse = (css: string) => {
      if (!css) return { r: 0, g: 0, b: 0, a: 0 }
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = 'rgba(0,0,0,0)'
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return d[3] === 0
        ? { r: 0, g: 0, b: 0, a: 0 }
        : { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }
    }
    type Rgba = { r: number; g: number; b: number; a: number }
    const blend = (fg: Rgba, bg: Rgba): Rgba => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    })
    const luminance = ({ r, g, b }: Rgba) => {
      const lin = (v: number) => {
        const c = v / 255
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
      }
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    }
    const backgroundOf = (el: Element) => {
      const chain: Element[] = []
      for (let node: Element | null = el; node; node = node.parentElement) chain.push(node)
      let bg: Rgba = { r: 21, g: 16, b: 13, a: 1 }
      for (let i = chain.length - 1; i >= 0; i--) {
        const node = chain[i]
        const cs = getComputedStyle(node)
        const own = parse(cs.backgroundColor)
        if (own.a > 0) bg = blend(own, bg)
        // A full-cover absolutely positioned child paints above its parent's
        // background (e.g. the active filter pill and the favicon tile).
        for (const child of node.children) {
          const ccs = getComputedStyle(child)
          if (ccs.position !== 'absolute') continue
          if (ccs.visibility === 'hidden' || parseFloat(ccs.opacity || '1') < 0.5) continue
          const cr = child.getBoundingClientRect()
          const nr = node.getBoundingClientRect()
          if (cr.width < nr.width - 6 || cr.height < nr.height - 6) continue
          const overlay = parse(ccs.backgroundColor)
          if (overlay.a > 0.3) bg = blend(overlay, bg)
        }
      }
      return bg
    }

    const issues: { tag: string; text: string; fg: string; bg: string; contrast: number }[] = []
    for (const el of document.querySelectorAll('body *')) {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'CANVAS', 'svg', 'path', 'IMG'].includes(el.tagName))
        continue
      const hasText = [...el.childNodes].some(
        (node) => node.nodeType === 3 && (node.textContent || '').trim().length > 0
      )
      if (!hasText) continue
      if (el.closest('.sr-only, [disabled], [aria-disabled="true"]')) continue
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none') continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      const parsed = parse(cs.color)
      if (parsed.a === 0) continue
      let opacity = 1
      for (let node: Element | null = el; node; node = node.parentElement) {
        opacity *= parseFloat(getComputedStyle(node).opacity || '1')
      }
      if (opacity < 0.55) continue
      const bg = backgroundOf(el)
      const fg = blend({ ...parsed, a: parsed.a * opacity }, bg)
      const l1 = luminance(fg)
      const l2 = luminance(bg)
      const contrast = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
      if (contrast < 3.5) {
        issues.push({
          tag: el.tagName,
          text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48),
          fg: `rgb(${Math.round(fg.r)}, ${Math.round(fg.g)}, ${Math.round(fg.b)})`,
          bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
          contrast: Math.round(contrast * 100) / 100,
        })
      }
    }
    return issues
  })
}

test('terminal theme keeps sections, palette and drawer legible on mobile and desktop', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'terminal'))
  for (const [width, height] of [
    [375, 667],
    [1440, 900],
  ] as const) {
    await open(page, width, height)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal')

    const colors = await page.evaluate(() => {
      const pick = (selector: string) => {
        const el = document.querySelector(selector)
        if (!el) return null
        const cs = getComputedStyle(el)
        return { color: cs.color, bg: cs.backgroundColor }
      }
      return {
        body: pick('body'),
        hero: pick('#home'),
        heading: pick('#home h1'),
        card: pick('#home [data-annotate="profile-card"] > div > div'),
      }
    })
    expect(colors.body?.color, `body ink at ${width}px`).toBe('rgb(245, 237, 226)')
    expect(colors.body?.bg, `body surface at ${width}px`).toBe('rgb(21, 16, 13)')
    expect(colors.hero?.bg, `hero surface at ${width}px`).toBe('rgb(26, 20, 17)')
    expect(colors.heading?.color, `hero heading at ${width}px`).toBe('rgb(245, 237, 226)')
    expect(colors.card?.bg, `profile card surface at ${width}px`).toBe('rgb(32, 25, 21)')

    // Scroll through once so every revealed section is painted, then audit.
    await page.evaluate(async () => {
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
      for (let y = 0; y <= document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y)
        await wait(45)
      }
      window.scrollTo(0, 0)
      await wait(450)
    })
    expect(await terminalContrastIssues(page), `page contrast at ${width}px`).toEqual([])

    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'Command palette' })
    await expect(dialog).toBeVisible()
    const input = page.getByRole('combobox', { name: 'Search commands' })
    await expect(input).toHaveCSS('color', 'rgb(245, 237, 226)')
    await input.fill('rust')
    await expect(dialog.getByRole('option').first()).toContainText('RustRush 2.0')
    expect(await terminalContrastIssues(page), `palette contrast at ${width}px`).toEqual([])
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    if (width < 1024) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      const drawer = page.getByRole('dialog', { name: 'Navigation menu' })
      await expect(drawer).toBeVisible()
      expect(await terminalContrastIssues(page), `drawer contrast at ${width}px`).toEqual([])
      await drawer.getByRole('button', { name: 'Close menu' }).click()
      await expect(drawer).toBeHidden()
    }
  }
})

test('mobile filters, about cards and terminals resize inside narrow screens', async ({ page }) => {
  for (const width of [320, 375]) {
    await open(page, width, 667)
    const layout = await page.evaluate(() => {
      const vw = window.innerWidth
      const filters = ['work', 'skills', 'journey'].map((id) => {
        const section = document.getElementById(id)!
        const buttons = [...section.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')]
        const group = buttons[0]?.parentElement
        return {
          id,
          wrap: group ? getComputedStyle(group).flexWrap : '',
          count: buttons.length,
          inside: buttons.every((b) => {
            const r = b.getBoundingClientRect()
            return r.left >= -1 && r.right <= vw + 1
          }),
          overflow: group ? group.scrollWidth > group.clientWidth + 1 : true,
        }
      })

      const emailSpan = document
        .querySelector<HTMLElement>('#contact button[aria-label^="Copy email address"]')
        ?.querySelector<HTMLElement>(':scope > span')
      const emailRect = emailSpan?.getBoundingClientRect()
      const emailStyle = emailSpan ? getComputedStyle(emailSpan) : null
      const aboutCards = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-annotate="vbyld"], [data-annotate="about-photo"]'
        ),
      ].map((el) => {
        const r = el.getBoundingClientRect()
        return { left: r.left, right: r.right, width: r.width }
      })
      const photo = document.querySelector<HTMLElement>('[data-annotate="about-photo"] img')
      const photoOverlay = photo?.parentElement?.querySelector<HTMLElement>(':scope > [aria-hidden]')
      const githubTerminal = document.querySelector<HTMLElement>('#github pre')?.parentElement
      const skillsTerminal = document.querySelector<HTMLElement>('#skills pre')

      return {
        filters,
        email:
          emailSpan && emailRect && emailStyle
            ? {
                oneLine: emailRect.height <= parseFloat(emailStyle.fontSize) * 1.4,
                fits: emailSpan.scrollWidth <= emailSpan.clientWidth + 1,
                inside: emailRect.left >= 0 && emailRect.right <= vw + 1,
              }
            : null,
        aboutCards,
        photoOverlayOpacity: photoOverlay ? getComputedStyle(photoOverlay).opacity : 'missing',
        githubTerminal: githubTerminal
          ? githubTerminal.scrollWidth <= githubTerminal.clientWidth + 1
          : false,
        skillsTerminal: skillsTerminal
          ? skillsTerminal.scrollWidth <= skillsTerminal.clientWidth + 1
          : false,
      }
    })

    for (const filter of layout.filters) {
      expect(filter.count, `${filter.id} filters exist at ${width}px`).toBeGreaterThan(2)
      expect(filter.wrap, `${filter.id} filters wrap at ${width}px`).toBe('wrap')
      expect(filter.inside, `${filter.id} filters stay on screen at ${width}px`).toBe(true)
      expect(filter.overflow, `${filter.id} filters do not scroll sideways at ${width}px`).toBe(
        false
      )
    }

    expect(layout.email, `email card exists at ${width}px`).toBeTruthy()
    expect(layout.email!.oneLine, `email stays on one line at ${width}px`).toBe(true)
    expect(layout.email!.fits, `email fits its row at ${width}px`).toBe(true)
    expect(layout.email!.inside, `email stays on screen at ${width}px`).toBe(true)

    expect(layout.aboutCards.length, `about visual cards at ${width}px`).toBe(2)
    for (const card of layout.aboutCards) {
      expect(card.left, `about card inside left edge at ${width}px`).toBeGreaterThanOrEqual(-1)
      expect(card.right, `about card inside right edge at ${width}px`).toBeLessThanOrEqual(
        width + 1
      )
    }
    expect(layout.aboutCards[0].width, `about cards share width at ${width}px`).toBeCloseTo(
      layout.aboutCards[1].width,
      0
    )
    expect(layout.aboutCards[1].left, `about cards stack at ${width}px`).toBeCloseTo(
      layout.aboutCards[0].left,
      0
    )
    // Under reduced motion the ANSI overlay stays hidden at rest, so the photo is crisp.
    expect(layout.photoOverlayOpacity, `photo overlay hidden at rest at ${width}px`).toBe('0')
    expect(layout.githubTerminal, `github terminal fits at ${width}px`).toBe(true)
    expect(layout.skillsTerminal, `skills terminal fits at ${width}px`).toBe(true)
  }
})
