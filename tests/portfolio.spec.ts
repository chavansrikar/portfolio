import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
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
      const card = document.querySelector<HTMLElement>('#home [data-annotate="profile-card"]')
      const rect = card?.getBoundingClientRect()
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        cardFits: !!(rect && rect.left >= -0.5 && rect.right <= window.innerWidth + 0.5),
      }
    })
    expect(layout.scrollWidth, `no overflow at ${width}px`).toBeLessThanOrEqual(layout.innerWidth)
    expect(layout.cardFits, `profile card fits at ${width}px`).toBe(true)
  }
})

test('every ASCII glyph uses one near-black ink, with the crab accents reserved', async ({
  page,
}) => {
  // One ink family: near-black #0b0b0b everywhere, except the navbar
  // monogram, which opts into the deep crab accent #bf3620.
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

test('hero is the passport card and the crab accent stays on the navbar monogram', async ({
  page,
}) => {
  await open(page, 1440)
  // Only the navbar monogram opts into the deep crab accent #bf3620.
  const monogram = page.locator('header a[aria-label="Back to top"] .ascii-orange').first()
  await expect(monogram).toHaveClass(/ascii-orange/)
  await expect(monogram).toHaveCSS('color', 'rgb(191, 54, 32)')

  const hero = page.locator('#home')
  await expect(hero.locator('[data-annotate="profile-card"]')).toBeVisible()
  await expect(hero.locator('[data-annotate="hero-grid"]')).toBeAttached()
  await expect(hero.locator('.ascii-orange')).toHaveCount(0)
  await expect(hero.locator('.ascii.flex')).toHaveCount(0)
  await expect(hero.locator('h1')).toHaveClass(/sr-only/)

  // Removed features stay gone.
  for (const selector of [
    '[data-annotate="hero-terminal"]',
    '#about',
    '[data-annotate="about-photo"]',
    '[data-annotate="vbyld"]',
  ]) {
    await expect(page.locator(selector), `${selector} was removed`).toHaveCount(0)
  }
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
  // Wait for the live GitHub fetch (or its fallback) to replace the skeletons.
  const repos = page.locator('#github a[href^="https://github.com/chavansrikar/"]')
  await expect(repos).toHaveCount(6, { timeout: 12000 })

  for (const [label, selector, total] of [
    [/show 2 builds/i, '#builds article', 6],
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

  await page.getByRole('combobox', { name: 'Search commands' }).fill('journey')
  await expect(dialog.getByRole('option').first()).toContainText('Journey')
  await page.keyboard.press('Enter')

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#journey$/)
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

test('NASA meatball logo opens the mission log', async ({ page }) => {
  await open(page, 1440)
  const log = page.locator('#nasa')
  const logo = log.getByTestId('nasa-logo')

  await expect(logo).toBeVisible()
  await expect(logo).toHaveAttribute('alt', 'NASA')
  await expect(logo).toHaveAttribute('src', /nasa-logo\.svg$/)
  expect(
    await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    'NASA logo image loaded'
  ).toBe(true)
  await expect(log).not.toContainText('// Mission log')
  const beforeHeading = await log.evaluate((root) => {
    const mark = root.querySelector('[data-testid="nasa-logo"]')!
    const heading = root.querySelector('#nasa-heading')!
    return !!(mark.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)
  })
  expect(beforeHeading, 'NASA logo sits at the start of the mission log').toBe(true)
})

test('ATLAS globe drag turns the surface opposite the pointer', async ({ page }) => {
  await open(page, 1440)
  const globe = page.locator('#nasa [role="group"]')
  await globe.scrollIntoViewIfNeeded()
  const canvas = globe.locator('canvas')
  const marker = globe.locator('div.will-change-transform')

  await expect(canvas).toBeVisible()
  await expect
    .poll(() => marker.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBe(1)

  const markerX = () =>
    marker.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)
  const before = await markerX()
  const box = await canvas.boundingBox()
  expect(box).toBeTruthy()
  const cx = box!.x + box!.width / 2
  const cy = box!.y + box!.height / 2

  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx + 80, cy, { steps: 8 })
  await page.mouse.up()

  const after = await markerX()
  expect(after, 'dragging right moves the globe surface left').toBeLessThan(before - 1)

  // Reset returns to the opening view of India.
  await globe.getByRole('button', { name: 'Reset globe rotation' }).click()
  expect(await markerX()).toBeCloseTo(before, 1)
})

test('profile portrait keeps its photo and paints monochrome ASCII only around the cursor', async ({
  page,
}) => {
  await open(page, 1440)
  const card = page.locator('#home [data-annotate="profile-card"]')
  const canvas = card.getByTestId('profile-ascii-canvas')
  const photo = card.locator('img').first()

  await expect(canvas).toBeVisible()
  await expect(photo).toBeVisible()
  await expect(photo).toHaveCSS('filter', 'none')

  const box = await canvas.boundingBox()
  expect(box).toBeTruthy()
  const cx = box!.x + box!.width / 2
  const cy = box!.y + box!.height / 2
  await page.mouse.move(cx - 24, cy - 24)
  await page.mouse.move(cx, cy, { steps: 4 })

  const read = () =>
    page.evaluate(
      ({ x, y }) => {
        const el = document.querySelector<HTMLCanvasElement>(
          '#home [data-testid="profile-ascii-canvas"]'
        )
        const ctx = el?.getContext('2d')
        if (!el || !ctx) return null
        const rect = el.getBoundingClientRect()
        const scaleX = el.width / rect.width
        const scaleY = el.height / rect.height
        const gx = (x - rect.left) * scaleX
        const gy = (y - rect.top) * scaleY
        const maxRadius = 132 * Math.max(scaleX, scaleY)
        const data = ctx.getImageData(0, 0, el.width, el.height).data
        let near = 0
        let far = 0
        let maxChroma = 0
        for (let py = 0; py < el.height; py++) {
          for (let px = 0; px < el.width; px++) {
            const i = (py * el.width + px) * 4
            if (data[i + 3] < 128) continue
            const r = data[i]
            const g = data[i + 1]
            const b = data[i + 2]
            maxChroma = Math.max(maxChroma, Math.max(r, g, b) - Math.min(r, g, b))
            if (Math.hypot(px - gx, py - gy) <= maxRadius) near++
            else far++
          }
        }
        return { near, far, maxChroma }
      },
      { x: cx, y: cy }
    )

  await expect.poll(async () => (await read())?.near ?? 0, { timeout: 4000 }).toBeGreaterThan(100)
  const result = await read()
  expect(result).toBeTruthy()
  expect(result!.far, 'ASCII lens stays around the cursor, not the whole portrait').toBe(0)
  expect(result!.maxChroma, 'spotlight and glyphs are monochrome').toBeLessThanOrEqual(20)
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

test('profile ASCII spotlight draws a still frame under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, 1440)
  const canvas = page.locator('#home [data-testid="profile-ascii-canvas"]')
  await expect(canvas).toBeVisible()

  const box = await canvas.boundingBox()
  expect(box).toBeTruthy()
  const cx = box!.x + box!.width / 2
  const cy = box!.y + box!.height / 2
  await page.mouse.move(cx - 10, cy - 10)
  await page.mouse.move(cx, cy, { steps: 3 })

  const painted = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const data = el.getContext('2d')?.getImageData(0, 0, el.width, el.height).data
      if (!data) return 0
      let count = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count++
      return count
    })
  await expect.poll(painted, { timeout: 4000 }).toBeGreaterThan(50)

  const frame = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL())
  await page.waitForTimeout(400)
  expect(await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL())).toBe(frame)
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

  await expect(dividers.filter({ hasText: '[ 08 / JOURNEY ]' })).toHaveCount(1)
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
// Footer redesign: section Navigate items are real, boxed anchors inside a
// labelled nav; the mobile footer stays one column and off the overflow axis.
// Geometry assertions allow sub-pixel rounding but not structural breakage.
// ---------------------------------------------------------------------------

const FOOTER_NAV_NAME = 'Footer navigation'
const FOOTER_SECTIONS = [
  'Philosophy',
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

  const philosophy = page.locator('header nav ul a[href="#philosophy"]').first()
  await expect(philosophy).toBeVisible()
  await philosophy.click()
  await expect(page).toHaveURL(/#philosophy$/)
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

  // Clicking an impact label opens its note and makes the text editable.
  const impact = page.locator('#impact')
  await impact.getByText('NASA Space Apps 2026', { exact: true }).click()
  const panel = page.locator('aside[data-edit-ui]')
  await expect(panel).toContainText('Impact strip')
  await expect(panel).toContainText('What this conveys')
  await expect(page.locator('#impact [data-editing="true"]')).toHaveCount(1)

  // The direction textarea works without relying on contenteditable.
  const direction = 'Lead with shipping proof, then the role. Keep it to one clear sentence.'
  const noteBox = page.getByTestId('feature-direction')
  await noteBox.fill(direction)
  await expect(noteBox).toHaveValue(direction)
  const noteStore = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('portfolio-edit-feedback-v1') ?? '{}')
  )
  expect(noteStore.impact).toBe(direction)

  // Copy notes produces a Markdown summary ready to paste in chat.
  await page.getByRole('button', { name: 'Copy notes' }).click()
  await expect(page.locator('[data-edit-ui]').first()).toContainText('Copied notes')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('## Impact strip (`impact`)')
  expect(copied).toContain(direction)

  // Inline text editing still works alongside the note.
  await impact.getByText('NASA Space Apps 2026', { exact: true }).click()
  await expect(page.locator('#impact [data-editing="true"]')).toHaveCount(1)
  await page.keyboard.press('Control+A')
  await page.keyboard.type('NASA Space Apps 2026 Edited')
  await page.keyboard.press('Enter')
  await expect(impact).toContainText('NASA Space Apps 2026 Edited')
  await expect(panel).toContainText('Edited in this feature')

  const draft = await page.evaluate(() => localStorage.getItem('portfolio-edit-overrides-v1'))
  expect(draft).toContain('NASA Space Apps 2026 Edited')

  // Export JSON carries both the text edit and the direction note.
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export JSON' }).click(),
  ])
  const exported = JSON.parse(readFileSync((await download.path()) ?? '', 'utf8'))
  expect(exported.features.impact.direction).toBe(direction)
  expect(
    Object.values(exported.features.impact.fields).some(
      (field: { text?: string }) => field.text === 'NASA Space Apps 2026 Edited'
    )
  ).toBe(true)

  // Both drafts are reapplied on the next visit.
  await page.reload()
  await expect(impact).toContainText('NASA Space Apps 2026 Edited')
  await impact.getByText('NASA Space Apps 2026 Edited', { exact: true }).click()
  await expect(page.getByTestId('feature-direction')).toHaveValue(direction)

  // Reset clears both text edits and notes and restores the original label.
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(impact).toContainText('NASA Space Apps 2026')
  await expect(impact).not.toContainText('NASA Space Apps 2026 Edited')
  expect(
    await page.evaluate(() => localStorage.getItem('portfolio-edit-feedback-v1'))
  ).toBeNull()
  expect(
    await page.evaluate(() => localStorage.getItem('portfolio-edit-overrides-v1'))
  ).toBeNull()

  await page.goto('/')
  await expect(page.locator('[data-edit-ui]')).toHaveCount(0)
})
