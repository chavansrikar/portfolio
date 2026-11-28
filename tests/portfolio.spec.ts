import { expect, test, type Page } from '@playwright/test'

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
    await expect(page.getByTestId('wallpaper')).toBeAttached()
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

test('every ASCII glyph uses one monochrome green ink', async ({ page }) => {
  // The ambient wallpaper is mounted at both widths; the ink must stay uniform.
  for (const width of [320, 1440]) {
    await open(page, width)
    await expect(page.getByTestId('wallpaper')).toBeAttached()
    const inks = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.ascii')]
        .filter((el) => el.textContent?.trim())
        .map((el) => getComputedStyle(el).color)
    )
    expect(inks.length, `glyph count at ${width}px`).toBeGreaterThan(20)
    expect(new Set(inks), `monochrome ink at ${width}px`).toEqual(
      new Set(['rgb(116, 255, 176)'])
    )
  }
})

test('mobile show-more controls reveal the full lists', async ({ page }) => {
  await open(page, 390, 844)
  expect(await page.locator('#builds article').count()).toBe(4)
  expect(await page.locator('#work article').count()).toBe(6)
  expect(await page.locator('#github a.glass').count()).toBe(6)

  for (const [label, selector, total] of [
    [/show 2 builds/i, '#builds article', 6],
    [/show 4 projects/i, '#work article', 10],
    [/show 6 repos/i, '#github a.glass', 12],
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
  await expect(page.getByTestId('timeline-card')).toHaveCount(11)

  await page.getByRole('button', { name: 'Achievements' }).click()
  await expect(page.getByTestId('timeline-card')).toHaveCount(6)
  await expect(page.getByTestId('timeline-card').first()).toContainText('NASA Space Apps')

  await page.locator('#journey').getByRole('button', { name: 'All', exact: true }).click()
  await expect(page.getByTestId('timeline-card')).toHaveCount(11)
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

test('ambient wallpaper is fixed, inert and behind page content', async ({ page }) => {
  await open(page, 1440)
  const wallpaper = page.getByTestId('wallpaper')
  await expect(wallpaper).toBeAttached()

  const box = await wallpaper.evaluate((el) => {
    const s = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    return {
      position: s.position,
      pointerEvents: s.pointerEvents,
      ariaHidden: el.getAttribute('aria-hidden'),
      top: r.top,
      left: r.left,
      right: r.right,
      bottom: r.bottom,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    }
  })
  expect(box.position).toBe('fixed')
  expect(box.pointerEvents).toBe('none')
  expect(box.ariaHidden).toBe('true')
  // inset-0 semantics: the wallpaper covers the whole viewport (allow a little
  // slack for a subtle transform used by the drift effect).
  const slack = box.viewportWidth * 0.01
  expect(box.top).toBeLessThanOrEqual(slack)
  expect(box.left).toBeLessThanOrEqual(slack)
  expect(box.right).toBeGreaterThanOrEqual(box.viewportWidth - slack)
  expect(box.bottom).toBeGreaterThanOrEqual(box.viewportHeight - slack)

  // A hero button must win the hit test — the wallpaper never intercepts clicks.
  const cta = page.getByRole('link', { name: /See latest builds/i })
  await cta.scrollIntoViewIfNeeded()
  const clickable = await cta.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return !!hit && el.contains(hit)
  })
  expect(clickable, 'hero CTA is on top of the wallpaper').toBe(true)
})

test('wallpaper drift has no running animation under reduced motion', async ({ page }) => {
  await open(page, 1440)
  await expect(page.getByTestId('wallpaper')).toBeAttached()

  const animations = await page.getByTestId('wallpaper').evaluate((root) => {
    // Check ribbons when present, otherwise fall back to the root element.
    const nodes = [root, ...root.querySelectorAll<HTMLElement>('*')]
    return nodes.map((el) => {
      const s = getComputedStyle(el)
      return {
        name: s.animationName,
        duration: s.animationDuration,
        iterationCount: s.animationIterationCount,
        playState: s.animationPlayState,
        // An implementation may expose its own "drift disabled" flag.
        disabled: [...el.attributes].some(
          ({ name, value }) =>
            name.startsWith('data-') &&
            /^(true|none|off|disabled|reduced|paused|static)$/i.test(value.trim())
        ),
      }
    })
  })

  const running = animations.filter(
    (a) =>
      !a.disabled &&
      a.name !== 'none' &&
      a.playState !== 'paused' &&
      /infinite/i.test(a.iterationCount) &&
      parseFloat(a.duration) > 0.05
  )
  expect(running, 'no infinite running CSS animation in the wallpaper').toEqual([])
})

test('hero CTA still scrolls to builds with the wallpaper present', async ({ page }) => {
  await open(page, 1440)
  await expect(page.getByTestId('wallpaper')).toBeAttached()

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
  'pre, .ascii, .no-scrollbar, .overflow-x-auto, [aria-hidden="true"], [hidden], script, style'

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
