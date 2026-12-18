import { expect, test, type Page } from '@playwright/test'
import { hoverEffects } from '../src/hover-lab/catalog'

const LAB_URL = '/hover-lab.html'
const STORAGE_KEY = 'srikar:hover-lab-v1'

const effect = (id: number) => {
  const found = hoverEffects.find((item) => item.id === id)
  if (!found) throw new Error(`Missing hover effect #${id}`)
  return found
}
const keepLabel = (id: number) => `Keep effect ${id}: ${effect(id).title}`
const cutLabel = (id: number) => `Cut effect ${id}: ${effect(id).title}`

test.beforeEach(async ({ page }) => {
  // The main suite defaults to reduced motion; Hover Lab demos are motion demos.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
})

async function open(page: Page, width = 1440, height = 1000) {
  await page.setViewportSize({ width, height })
  await page.goto(LAB_URL)
  await expect(page.getByTestId('hover-lab')).toBeVisible()
  await page.waitForTimeout(200)
}

test('renders 20 numbered hover effects in four groups on a forced-paper noindex page', async ({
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

  await expect(page).toHaveTitle(/Hover Lab/)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('paper')

  const cards = page.locator('[data-effect]')
  await expect(cards).toHaveCount(20)
  const ids = await cards.evaluateAll((els) =>
    els.map((el) => Number(el.getAttribute('data-effect')))
  )
  expect(ids).toEqual(hoverEffects.map((item) => item.id))
  await expect(page.locator('[data-category]')).toHaveCount(4)

  // Every numbered card mounts a real live demo and a replay control.
  for (const item of hoverEffects) {
    await expect(page.getByTestId(`hover-demo-${item.id}`)).toBeAttached()
    await expect(
      page.getByRole('button', { name: `Replay effect ${item.id}: ${item.title}` })
    ).toBeAttached()
  }
  for (const testId of [
    'magnetic-stage',
    'fill-button',
    'gradient-border',
    'gooey-button',
    'elastic-button',
    'tilt-card',
    'spotlight-card',
    'conic-card',
    'magnetic-grid',
    'view-card',
    'scramble',
    'split-line',
    'underline-link',
    'image-text',
    'marquee-track',
    'cursor-stage',
    'cursor-ring',
    'clip-card',
    'liquid-card',
    'glitch-text',
  ]) {
    await expect(page.getByTestId(testId)).toBeAttached()
  }
  await expect(page.locator('.hl-flip')).toHaveCount(1)
  await expect(page.locator('[data-testid="hover-demo-11"] img').first()).toBeAttached()
  await expect(page.locator('[data-testid="hover-demo-18"] img')).toHaveCount(2)

  // Links point to the sibling preview and back to the main site root.
  await expect(page.getByTestId('motion-review-link')).toHaveAttribute(
    'href',
    '/motion-preview.html'
  )
  const mainHref = await page
    .getByRole('link', { name: /open main portfolio/i })
    .getAttribute('href')
  expect(mainHref).toBe('/')
})

test('has no horizontal overflow at phone and desktop widths', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await open(page, width)
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      cards: [...document.querySelectorAll<HTMLElement>('[data-effect]')].map((el) => {
        const rect = el.getBoundingClientRect()
        return { left: rect.left, right: rect.right }
      }),
    }))
    expect(layout.scrollWidth, `no overflow at ${width}px`).toBeLessThanOrEqual(layout.innerWidth)
    expect(layout.cards).toHaveLength(20)
    for (const card of layout.cards) {
      expect(card.left, `card left edge at ${width}px`).toBeGreaterThanOrEqual(-0.5)
      expect(card.right, `card right edge at ${width}px`).toBeLessThanOrEqual(
        layout.innerWidth + 0.5
      )
    }
  }
})

test('Keep/Cut decisions persist locally, toggle off and clear', async ({ page }) => {
  await open(page, 1440)

  const counts = page.getByTestId('decision-counts')
  await expect(counts).toHaveText('Keep 0 · Cut 0 · Open 20')

  const card1 = page.locator('[data-effect="1"]')
  const card2 = page.locator('[data-effect="2"]')
  const card4 = page.locator('[data-effect="4"]')

  await card1.getByRole('button', { name: keepLabel(1) }).click()
  await card4.getByRole('button', { name: keepLabel(4) }).click()
  await card2.getByRole('button', { name: cutLabel(2) }).click()

  await expect(counts).toHaveText('Keep 2 · Cut 1 · Open 17')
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
  await expect(page.getByTestId('hover-lab')).toBeVisible()
  await expect(counts).toHaveText('Keep 2 · Cut 1 · Open 17')
  await expect(card1).toHaveAttribute('data-decision', 'keep')
  await expect(card2).toHaveAttribute('data-decision', 'cut')

  // Clicking the active choice clears it.
  await card1.getByRole('button', { name: keepLabel(1) }).click()
  await expect(counts).toHaveText('Keep 1 · Cut 1 · Open 18')
  await expect(card1).toHaveAttribute('data-decision', 'undecided')

  await page.getByTestId('clear-decisions').click()
  await expect(counts).toHaveText('Keep 0 · Cut 0 · Open 20')
  await expect(card2).toHaveAttribute('data-decision', 'undecided')
})

test('shortlist reflects picks and copies grouped plain text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, 1440)

  await page.locator('[data-effect="1"]').getByRole('button', { name: keepLabel(1) }).click()
  await page.locator('[data-effect="2"]').getByRole('button', { name: cutLabel(2) }).click()

  const shortlist = page.getByTestId('shortlist-text')
  const text = await shortlist.inputValue()
  const keepSection = text.split('Cut (1)')[0] ?? ''
  const cutSection = (text.split('Cut (1)')[1] ?? '').split('Undecided (18)')[0] ?? ''
  expect(keepSection).toContain('Keep (1)')
  expect(keepSection).toContain('#1 Magnetic pull')
  expect(keepSection).toContain('[Buttons]')
  expect(keepSection).not.toContain('#2 Direction-aware fill')
  expect(cutSection).toContain('#2 Direction-aware fill')
  expect(text).toContain('Undecided (18)')

  await page.getByTestId('copy-shortlist-bottom').click()
  await expect(page.getByTestId('copy-status')).toContainText(/Copied to clipboard/i)
  const clip = await page.evaluate(() => navigator.clipboard.readText())
  expect(clip).toBe(text)

  // The header copy button uses the same shortlist.
  await expect(page.getByTestId('copy-shortlist')).toBeVisible()
})

test('button hover demos pull, fill, glow, meld and squish', async ({ page }) => {
  await open(page, 1440)

  // #1 Magnetic pull
  const magneticStage = page.getByTestId('magnetic-stage')
  await magneticStage.scrollIntoViewIfNeeded()
  const magneticWrapper = magneticStage.locator(':scope > div').first()
  const magneticButton = magneticStage.locator('button')
  const mBox = (await magneticButton.boundingBox())!
  await page.mouse.move(mBox.x + mBox.width - 8, mBox.y + mBox.height / 2, { steps: 5 })
  await expect
    .poll(() =>
      magneticWrapper.evaluate((el) => {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
        return Math.hypot(m.m41, m.m42)
      })
    )
    .toBeGreaterThan(0.5)
  await page.mouse.move(5, 5)

  // #2 Direction-aware fill — entering from the right fills from the right.
  const fillButton = page.getByTestId('fill-button')
  await fillButton.scrollIntoViewIfNeeded()
  const fBox = (await fillButton.boundingBox())!
  await page.mouse.move(fBox.x + fBox.width + 20, fBox.y + fBox.height / 2)
  await page.mouse.move(fBox.x + fBox.width - 6, fBox.y + fBox.height / 2, { steps: 6 })
  await expect
    .poll(() => fillButton.locator('span').first().getAttribute('style'))
    .toContain('translate(0px, 0px)')
  await expect
    .poll(() =>
      fillButton
        .locator('span')
        .nth(1)
        .evaluate((el) => getComputedStyle(el).color)
    )
    .toBe('rgb(246, 243, 231)')
  await page.mouse.move(5, 5)
  await expect
    .poll(() =>
      fillButton.locator('span').first().evaluate((el) => {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
        return m.m41
      })
    )
    .toBeGreaterThan(30)

  // #3 Cursor gradient border
  const gradient = page.getByTestId('gradient-border')
  await gradient.hover({ position: { x: 70, y: 60 } })
  await expect
    .poll(() => gradient.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--mx')))
    .not.toBe('')

  // #4 Gooey blob button — the side blobs swell and stretch on hover.
  const gooey = page.getByTestId('gooey-button')
  await gooey.scrollIntoViewIfNeeded()
  const blobs = page.locator('[data-testid="hover-demo-4"] div[aria-hidden] > span')
  await expect(blobs).toHaveCount(3)
  const restWidth = await blobs.nth(1).evaluate((el) => el.getBoundingClientRect().width)
  await gooey.hover()
  await expect
    .poll(() => blobs.nth(1).evaluate((el) => el.getBoundingClientRect().width))
    .toBeGreaterThan(restWidth + 5)
  await page.mouse.move(5, 5)

  // #5 Elastic squish — hover scales up, press squishes down.
  const elastic = page.getByTestId('elastic-button')
  await elastic.scrollIntoViewIfNeeded()
  await elastic.hover()
  const elasticScale = () =>
    elastic.evaluate((el) => {
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
      return Math.hypot(m.a, m.b)
    })
  await expect.poll(elasticScale).toBeGreaterThan(1.03)
  await page.mouse.down()
  await expect.poll(elasticScale).toBeLessThan(0.97)
  await page.mouse.up()
  await page.mouse.move(5, 5)
})

test('card hover demos tilt, spotlight, orbit, magnetise, flip and label', async ({ page }) => {
  await open(page, 1440)

  // #6 3D tilt + glare
  const tilt = page.getByTestId('tilt-card')
  await tilt.hover({ position: { x: 26, y: 22 } })
  const tiltVars = await tilt.evaluate((el) => ({
    rx: (el as HTMLElement).style.getPropertyValue('--rx'),
    ry: (el as HTMLElement).style.getPropertyValue('--ry'),
  }))
  expect(tiltVars.rx).not.toBe('')
  expect(tiltVars.rx).not.toBe('0deg')
  expect(tiltVars.ry).not.toBe('')
  expect(tiltVars.ry).not.toBe('0deg')
  await page.mouse.move(5, 5)
  await expect
    .poll(() => tilt.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--rx')))
    .toBe('0deg')

  // #7 Spotlight surface
  const spotlight = page.getByTestId('spotlight-card')
  await spotlight.hover({ position: { x: 60, y: 50 } })
  await expect
    .poll(() =>
      spotlight.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--mx'))
    )
    .toMatch(/px$/)

  // #8 Conic border beam runs on its own.
  const conic = page.locator('[data-testid="conic-card"] .hl-conic-spin')
  // Scroll the card, not the endlessly spinning beam (Playwright waits for
  // stability, which a rotating element never reaches).
  await page
    .locator('[data-effect="8"]')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(200)
  expect(await conic.evaluate((el) => getComputedStyle(el).animationName)).toBe(
    'hl-conic-spin'
  )
  const conicStart = await conic.evaluate((el) => getComputedStyle(el).transform)
  await page.waitForTimeout(250)
  const conicLater = await conic.evaluate((el) => getComputedStyle(el).transform)
  expect(conicLater).not.toBe(conicStart)

  // #9 Magnetic tile grid
  const grid = page.getByTestId('magnetic-grid')
  await grid.hover({ position: { x: 24, y: 24 } })
  await expect
    .poll(() =>
      grid.evaluate(
        (el) => [...el.children].filter((child) => (child as HTMLElement).style.transform).length
      )
    )
    .toBeGreaterThan(0)
  await page.mouse.move(5, 5)
  await expect
    .poll(() =>
      grid.evaluate(
        (el) => [...el.children].filter((child) => (child as HTMLElement).style.transform).length
      )
    )
    .toBe(0)

  // #10 3D flip card — hover flips, keyboard focus flips.
  const flip = page.locator('.hl-flip')
  await flip.scrollIntoViewIfNeeded()
  const flipInner = flip.locator('.hl-flip-inner')
  await flip.hover({ position: { x: 80, y: 80 } })
  await expect
    .poll(() => flipInner.evaluate((el) => getComputedStyle(el).transform))
    .toContain('matrix3d')
  await page.mouse.move(5, 5)
  await expect
    .poll(() => flipInner.evaluate((el) => getComputedStyle(el).transform))
    .toBe('none')
  await flip.focus()
  await expect
    .poll(() => flipInner.evaluate((el) => getComputedStyle(el).transform))
    .toContain('matrix3d')
  await flip.blur()

  // #11 Cursor “View” bubble follows the pointer over the image.
  const viewCard = page.getByTestId('view-card')
  await viewCard.scrollIntoViewIfNeeded()
  await viewCard.hover({ position: { x: 170, y: 90 } })
  const bubble = page.getByTestId('view-bubble')
  await expect.poll(() => bubble.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  expect(await bubble.evaluate((el) => (el as HTMLElement).style.transform)).not.toBe('')
  await page.mouse.move(5, 5)
  await expect.poll(() => bubble.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
})

test('type hover demos scramble, stagger, underline, fill and accelerate', async ({ page }) => {
  await open(page, 1440)

  // #12 Text scramble
  const scramble = page.getByTestId('scramble')
  await scramble.scrollIntoViewIfNeeded()
  await scramble.hover()
  await expect.poll(async () => (await scramble.textContent())?.trim()).not.toBe('DECODE')
  await expect
    .poll(async () => (await scramble.textContent())?.trim(), { timeout: 3000 })
    .toBe('DECODE')
  await page.mouse.move(5, 5)

  // #13 Split-letter stagger
  const split = page.getByTestId('split-line')
  await split.scrollIntoViewIfNeeded()
  const firstLetter = split.locator('span').first()
  const before = (await firstLetter.boundingBox())!
  await split.hover({ position: { x: 40, y: 20 } })
  await expect
    .poll(async () => (await firstLetter.boundingBox())!.y)
    .toBeLessThan(before.y - 4)
  await page.mouse.move(5, 5)

  // #14 Underline draw
  const link = page.getByTestId('underline-link')
  await link.scrollIntoViewIfNeeded()
  const underlineScale = () =>
    link.evaluate((el) => {
      const transform = getComputedStyle(el, '::after').transform
      return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).a
    })
  expect(await underlineScale()).toBeLessThan(0.1)
  await link.hover()
  await expect.poll(underlineScale).toBeGreaterThan(0.95)
  await page.mouse.move(5, 5)

  // #15 Image-filled type
  const imageText = page.getByTestId('image-text')
  await imageText.scrollIntoViewIfNeeded()
  const fillColor = () =>
    imageText.evaluate((el) => getComputedStyle(el).getPropertyValue('-webkit-text-fill-color'))
  expect(await fillColor()).toBe('rgb(11, 11, 11)')
  await imageText.hover()
  await expect.poll(fillColor).toBe('rgba(0, 0, 0, 0)')
  await expect
    .poll(() => imageText.evaluate((el) => getComputedStyle(el).backgroundSize))
    .toContain('124%')
  await page.mouse.move(5, 5)

  // #16 Marquee speed control — hover noticeably outpaces the idle drift.
  const track = page.getByTestId('marquee-track')
  // Scroll the card rather than the always-moving track.
  await page
    .locator('[data-effect="16"]')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(250)
  const readMarquee = () =>
    track.evaluate((el) => {
      const transform = getComputedStyle(el).transform
      const x = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41
      return { x, half: el.scrollWidth / 2 }
    })
  const travel = async (ms: number) => {
    const start = await readMarquee()
    await page.waitForTimeout(ms)
    const end = await readMarquee()
    // The track translates left, so x becomes more negative as it travels.
    const delta = start.x - end.x
    return start.half > 0
      ? ((delta % start.half) + start.half) % start.half
      : Math.abs(delta)
  }
  const idleTravel = await travel(400)
  expect(idleTravel).toBeGreaterThan(2)
  const railBox = await track.evaluate((el) => {
    const rect = el.parentElement!.getBoundingClientRect()
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
  })
  await page.mouse.move(railBox.x + railBox.width / 2, railBox.y + railBox.height / 2)
  await page.waitForTimeout(500)
  const hoverTravel = await travel(400)
  expect(hoverTravel).toBeGreaterThan(idleTravel * 1.8)
  expect(hoverTravel).toBeGreaterThan(20)
  await page.mouse.move(5, 5)
})

test('cursor and image demos trail, reveal, distort and glitch', async ({ page }) => {
  await open(page, 1440)

  // #17 Trailing cursor
  const cursorStage = page.getByTestId('cursor-stage')
  await cursorStage.scrollIntoViewIfNeeded()
  const sBox = (await cursorStage.boundingBox())!
  expect(await cursorStage.evaluate((el) => getComputedStyle(el).cursor)).toBe('none')
  await page.mouse.move(sBox.x + sBox.width * 0.25, sBox.y + sBox.height * 0.3)
  await page.mouse.move(sBox.x + sBox.width * 0.62, sBox.y + sBox.height * 0.52, {
    steps: 6,
  })
  const ring = page.getByTestId('cursor-ring')
  await expect.poll(() => ring.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  await expect
    .poll(async () => {
      const rect = (await ring.locator('span').boundingBox())!
      return Math.hypot(
        rect.x + rect.width / 2 - (sBox.x + sBox.width * 0.62),
        rect.y + rect.height / 2 - (sBox.y + sBox.height * 0.52)
      )
    })
    .toBeLessThan(18)
  const chip = cursorStage.getByRole('button', { name: 'PROJECT' })
  await chip.hover()
  await expect
    .poll(async () => (await ring.locator('span').boundingBox())!.width)
    .toBeGreaterThan(50)
  await page.mouse.move(5, 5)

  // #18 Clip-path reveal
  const clipCard = page.getByTestId('clip-card')
  await clipCard.scrollIntoViewIfNeeded()
  const clipLayer = clipCard.locator('.hl-clip-layer')
  await clipCard.hover({ position: { x: 190, y: 95 } })
  expect(
    await clipCard.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--hl-rx'))
  ).not.toBe('')
  await expect
    .poll(() => clipLayer.evaluate((el) => getComputedStyle(el).clipPath))
    .toContain('118px')

  // #19 Liquid distortion
  const liquid = page.getByTestId('liquid-card')
  await liquid.scrollIntoViewIfNeeded()
  const liquidImage = liquid.locator('img')
  await expect.poll(() => liquidImage.evaluate((el) => getComputedStyle(el).filter)).toBe('none')
  await liquid.hover()
  await expect
    .poll(() => liquidImage.evaluate((el) => getComputedStyle(el).filter))
    .toContain('url(')
  await expect
    .poll(() =>
      liquidImage.evaluate(
        (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a
      )
    )
    .toBeGreaterThan(1.08)
  await page.mouse.move(5, 5)

  // #20 RGB glitch
  const glitch = page.getByTestId('glitch-text')
  await glitch.scrollIntoViewIfNeeded()
  await glitch.hover()
  await expect
    .poll(() => glitch.evaluate((el) => getComputedStyle(el, '::before').animationName))
    .toBe('hl-glitch-a')
  expect(
    await glitch.evaluate((el) => getComputedStyle(el, '::after').animationName)
  ).toBe('hl-glitch-b')
  expect(
    await glitch.evaluate((el) => Number(getComputedStyle(el, '::before').opacity))
  ).toBeGreaterThan(0.5)
  await page.mouse.move(5, 5)
  await expect
    .poll(() => glitch.evaluate((el) => Number(getComputedStyle(el, '::before').opacity)))
    .toBe(0)
})

test('Replay remounts one-shot demos', async ({ page }) => {
  await open(page, 1440)

  const scramble = page.getByTestId('scramble')
  await scramble.scrollIntoViewIfNeeded()
  await scramble.hover()
  await expect.poll(async () => (await scramble.textContent())?.trim()).not.toBe('DECODE')

  await page.getByRole('button', { name: 'Replay effect 12: Text scramble' }).click()
  await expect.poll(async () => (await scramble.textContent())?.trim()).toBe('DECODE')
})

test('reduced motion disables the looping beam, tilt and liquid filter', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, 1440)

  const conic = page.locator('[data-testid="conic-card"] .hl-conic-spin')
  await conic.scrollIntoViewIfNeeded()
  expect(await conic.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')

  const tilt = page.getByTestId('tilt-card')
  await tilt.hover({ position: { x: 30, y: 20 } })
  expect(
    await tilt.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--rx'))
  ).toBe('')

  const liquid = page.getByTestId('liquid-card')
  await liquid.scrollIntoViewIfNeeded()
  await liquid.hover()
  expect(
    await liquid.locator('img').evaluate((el) => getComputedStyle(el).filter)
  ).toBe('none')
})

test('the lab raises no runtime errors while all 20 demos are mounted', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await open(page, 1440)
  await expect(page.locator('[data-effect]')).toHaveCount(20)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(400)
  expect(errors).toEqual([])
})
