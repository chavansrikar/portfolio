import { expect, test, type Page } from '@playwright/test'
import { previewAnimations } from '../src/preview/catalog'

const PREVIEW_URL = '/motion-preview.html'
const STORAGE_KEY = 'srikar:motion-review-v1'

const animation = (id: number) => {
  const found = previewAnimations.find((a) => a.id === id)
  if (!found) throw new Error(`Missing preview animation #${id}`)
  return found
}
const keepLabel = (id: number) => `Keep animation ${id}: ${animation(id).title}`
const cutLabel = (id: number) => `Cut animation ${id}: ${animation(id).title}`

test.beforeEach(async ({ page }) => {
  // The main suite defaults to reduced motion; the preview is a motion gallery.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
})

async function open(page: Page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height })
  await page.goto(PREVIEW_URL)
  await expect(page.getByTestId('motion-preview')).toBeVisible()
  await page.waitForTimeout(200)
}

test('renders 30 numbered animation cards in four groups on a forced-paper noindex page', async ({
  page,
}) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('portfolio-theme', 'terminal')
    } catch {
      /* storage unavailable */
    }
  })
  await open(page, 1440)

  await expect(page).toHaveTitle(/Motion Review/)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('paper')

  const cards = page.locator('[data-animation]')
  await expect(cards).toHaveCount(30)
  const ids = await cards.evaluateAll((els) =>
    els.map((el) => Number(el.getAttribute('data-animation')))
  )
  expect(ids).toEqual(previewAnimations.map((a) => a.id))
  await expect(page.locator('[data-group]')).toHaveCount(4)

  // Real components are mounted live: both Nova tiers, Lenis toggle and the
  // main-portfolio link back to the site root.
  await expect(
    page.locator('[data-nova-demo="current"] canvas[data-nova-canvas]')
  ).toHaveCount(1)
  await expect(
    page.locator('[data-nova-demo="optimized"] canvas[data-nova-canvas]')
  ).toHaveCount(1)
  await expect(page.getByTestId('lenis-toggle')).toBeVisible()
  await expect(page.getByTestId('overlay-demo')).toHaveCount(0)
  await expect(page.locator('[data-animation="7"] canvas').first()).toBeAttached()
  await expect(page.locator('[data-animation="15"] img').first()).toBeVisible()
  const mainHref = await page
    .getByRole('link', { name: /open main portfolio/i })
    .getAttribute('href')
  expect(mainHref).toBe('/')
  await expect(page.getByTestId('hover-lab-link')).toHaveAttribute('href', '/hover-lab.html')
})

test('has no horizontal overflow at phone and desktop widths', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await open(page, width)
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      cards: [...document.querySelectorAll<HTMLElement>('[data-animation]')].map((el) => {
        const rect = el.getBoundingClientRect()
        return { left: rect.left, right: rect.right }
      }),
    }))
    expect(layout.scrollWidth, `no overflow at ${width}px`).toBeLessThanOrEqual(layout.innerWidth)
    expect(layout.cards).toHaveLength(30)
    for (const card of layout.cards) {
      expect(card.left, `card left edge at ${width}px`).toBeGreaterThanOrEqual(-0.5)
      expect(card.right, `card right edge at ${width}px`).toBeLessThanOrEqual(
        layout.innerWidth + 0.5
      )
    }
  }
})

test('Nova current and optimized demos both ignite on hover', async ({ page }) => {
  await open(page, 1440)
  const card = page.locator('[data-animation="1"]')
  await card.scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)

  for (const tier of ['current', 'optimized'] as const) {
    const canvas = card.locator(`[data-nova-demo="${tier}"] canvas[data-nova-canvas]`)
    await expect(canvas).toBeVisible()
    const box = (await canvas.boundingBox())!
    await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.4)
    await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.58, {
      steps: 10,
    })
    await page.waitForTimeout(900)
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
    expect(lit, `${tier} galaxy canvas lit`).toBeGreaterThan(20)
  }
})

test('Keep/Cut decisions persist locally and update counts', async ({ page }) => {
  await open(page, 1440)

  const counts = page.getByTestId('decision-counts')
  await expect(counts).toHaveText('Keep 0 · Cut 0 · Open 30')

  const card1 = page.locator('[data-animation="1"]')
  const card2 = page.locator('[data-animation="2"]')
  const card4 = page.locator('[data-animation="4"]')

  await card1.getByRole('button', { name: keepLabel(1) }).click()
  await card4.getByRole('button', { name: keepLabel(4) }).click()
  await card2.getByRole('button', { name: cutLabel(2) }).click()

  await expect(counts).toHaveText('Keep 2 · Cut 1 · Open 27')
  await expect(card1).toHaveAttribute('data-decision', 'keep')
  await expect(card2).toHaveAttribute('data-decision', 'cut')
  await expect(card4).toHaveAttribute('data-decision', 'keep')
  await expect(card1.getByRole('button', { name: keepLabel(1) })).toHaveAttribute(
    'aria-pressed',
    'true'
  )

  const stored = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)
  expect(JSON.parse(stored ?? '{}')).toMatchObject({
    '1': 'keep',
    '2': 'cut',
    '4': 'keep',
  })

  await page.reload()
  await expect(page.getByTestId('motion-preview')).toBeVisible()
  await expect(counts).toHaveText('Keep 2 · Cut 1 · Open 27')
  await expect(card1).toHaveAttribute('data-decision', 'keep')
  await expect(card2).toHaveAttribute('data-decision', 'cut')

  // Clicking the active choice clears it.
  await card1.getByRole('button', { name: keepLabel(1) }).click()
  await expect(counts).toHaveText('Keep 1 · Cut 1 · Open 28')
  await expect(card1).toHaveAttribute('data-decision', 'undecided')

  await page.getByTestId('clear-decisions').click()
  await expect(counts).toHaveText('Keep 0 · Cut 0 · Open 30')
})

test('shortlist reflects picks and copies grouped plain text', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, 1440)

  await page.locator('[data-animation="1"]').getByRole('button', { name: keepLabel(1) }).click()
  await page.locator('[data-animation="2"]').getByRole('button', { name: cutLabel(2) }).click()

  const shortlist = page.getByTestId('shortlist-text')
  const text = await shortlist.inputValue()
  const keepSection = text.split('Cut (1)')[0] ?? ''
  const cutSection = (text.split('Cut (1)')[1] ?? '').split('Undecided (28)')[0] ?? ''
  expect(keepSection).toContain('Keep (1)')
  expect(keepSection).toContain('#1 Nova portrait galaxy')
  expect(keepSection).not.toContain('#2 Lenis smooth scroll')
  expect(cutSection).toContain('#2 Lenis smooth scroll')
  expect(text).toContain('Undecided (28)')

  await page.getByTestId('copy-shortlist-bottom').click()
  await expect(page.getByTestId('copy-status')).toContainText(/Copied to clipboard/i)
  const clip = await page.evaluate(() => navigator.clipboard.readText())
  expect(clip).toBe(text)
})

test('Lenis toggle switches the preview smooth scroll and respects reduced motion', async ({
  page,
}) => {
  await open(page, 1440)
  const toggle = page.getByTestId('lenis-toggle')
  const hasLenis = () =>
    page.evaluate(() => document.documentElement.classList.contains('lenis'))

  await expect(toggle).toBeEnabled()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(hasLenis).toBe(true)

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(hasLenis).toBe(false)

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(hasLenis).toBe(true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(toggle).toBeDisabled()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(hasLenis).toBe(false)
})

test('overlay demo opens and closes with Escape and its close button', async ({
  page,
}) => {
  await open(page, 1440)
  const card = page.locator('[data-animation="29"]')
  await card.scrollIntoViewIfNeeded()
  const dialog = page.getByTestId('overlay-demo')

  await card.getByRole('button', { name: 'Open dialog' }).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  await card.getByRole('button', { name: 'Open dialog' }).click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await expect(dialog).toHaveCount(0)
})

test('boot demo mounts the real full-screen ASCII boot and finishes under reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, 1440)
  const card = page.locator('[data-animation="22"]')
  await card.scrollIntoViewIfNeeded()
  await card.getByRole('button', { name: 'Play boot screen' }).click()
  const boot = page.locator('[data-annotate="boot"]')
  await expect(boot).toBeVisible()
  await expect(boot).toHaveCount(0, { timeout: 4000 })
})

test('the preview page raises no runtime errors while all demos are mounted', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await open(page, 1440)
  await expect(page.locator('[data-animation]')).toHaveCount(30)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(400)
  expect(errors).toEqual([])
})
