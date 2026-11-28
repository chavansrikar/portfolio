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
  await expect(page.getByRole('navigation').getByRole('button', { name: /Quick jump/i })).toBeVisible()
  await page.getByRole('navigation').getByRole('button', { name: /Quick jump/i }).click()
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
