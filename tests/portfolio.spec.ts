import { expect, test, type Page } from '@playwright/test'

async function open(page: Page, width: number, height = 900) {
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#contact')).toBeAttached()
  await page.waitForTimeout(150)
}

/* --------------------------------------------------------------------------
   Layout & content
   -------------------------------------------------------------------------- */

test('has no horizontal overflow at phone, tablet and desktop widths', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await open(page, width)
    const layout = await page.evaluate(() => {
      const sections = [...document.querySelectorAll<HTMLElement>('main > section, footer')]
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        protruding: sections
          .filter((section) => {
            const rect = section.getBoundingClientRect()
            return rect.right > window.innerWidth + 0.5 || rect.left < -0.5
          })
          .map((section) => section.id || section.className),
      }
    })
    expect(layout.scrollWidth, `no overflow at ${width}px`).toBeLessThanOrEqual(layout.innerWidth)
    expect(layout.protruding, `sections fit at ${width}px`).toEqual([])
  }
})

test('hero states who Chavan is and offers two clear next steps', async ({ page }) => {
  await open(page, 390, 844)

  await expect(page.locator('h1')).toHaveText('I turn real problems into working software.')
  await expect(page.getByText('Open to new projects', { exact: true })).toBeVisible()

  const lead = page.locator('.hero__lead')
  await expect(lead).toContainText('Chavan Srikar')
  await expect(lead).toContainText('NASA Space Apps 2026')

  const workCta = page.locator('.hero__actions a', { hasText: 'View my work' })
  const contactCta = page.locator('.hero__actions a', { hasText: 'Get in touch' })
  await expect(workCta).toHaveAttribute('href', '#work')
  await expect(contactCta).toHaveAttribute('href', '#contact')

  const photo = page.locator('.hero__photo')
  await expect(photo).toHaveAttribute('alt', /Chavan Srikar/i)
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
    .toBe(true)

  await expect(page.locator('.hero__award')).toContainText('First place · NASA Space Apps 2026')
})

test('profile photo leads the hero on mobile and desktop', async ({ page }) => {
  await open(page, 390, 844)
  const mobileMedia = await page.locator('.hero__media').boundingBox()
  const mobileCopy = await page.locator('.hero__copy').boundingBox()
  expect(mobileMedia, 'hero photo is rendered').not.toBeNull()
  expect(mobileCopy, 'hero copy is rendered').not.toBeNull()
  expect(mobileMedia!.y, 'photo sits above the copy on mobile').toBeLessThan(mobileCopy!.y)

  await open(page, 1440)
  const desktopMedia = await page.locator('.hero__media').boundingBox()
  const desktopCopy = await page.locator('.hero__copy').boundingBox()
  expect(desktopMedia!.x, 'photo sits in the first column on desktop').toBeLessThan(desktopCopy!.x)
})

test('stats strip and services explain the offer in plain language', async ({ page }) => {
  await open(page, 390, 844)

  const stats = page.locator('.stats__item')
  await expect(stats).toHaveCount(4)
  await expect(page.locator('.stats')).toContainText('1st')
  await expect(page.locator('.stats')).toContainText('NASA Space Apps 2026')
  await expect(page.locator('.stats')).toContainText('21')
  await expect(page.locator('.stats')).toContainText('35+')

  const services = page.locator('#services .service')
  await expect(services).toHaveCount(3)
  await expect(services.nth(0).locator('h3')).toHaveText('Websites & web apps')
  await expect(services.nth(1).locator('h3')).toHaveText('AI tools that do a real job')
  await expect(services.nth(2).locator('h3')).toHaveText('Data made easy to understand')
  for (let i = 0; i < 3; i++) {
    await expect(services.nth(i).locator('.service__tags li').first()).toBeVisible()
  }
})

test('selected work presents five live flagship projects and six more', async ({ page }) => {
  await open(page, 1440)

  const projects = page.locator('#work article.project')
  await expect(projects).toHaveCount(5)
  await expect(projects.locator('.project__title')).toHaveText([
    'ATLAS Earth',
    'FoilSim-RS',
    'sheaf — PDF Nest',
    "Dr. Shalini's Homoeopathy",
    'ShopLaunch',
  ])

  const foil = projects.nth(1)
  await expect(foil).toContainText('Rust')
  await expect(foil.locator('.project__stack li').first()).toHaveText('Rust')
  await expect(foil.locator('.project__actions a.btn--primary')).toHaveAttribute(
    'href',
    'https://chavansrikar.github.io/foilsim-rs/'
  )
  await expect(foil.locator('.project__actions a.btn--ghost')).toHaveAttribute(
    'href',
    'https://github.com/chavansrikar/foilsim-rs'
  )

  for (let i = 0; i < 5; i++) {
    const project = projects.nth(i)
    const live = project.locator('.project__actions a.btn--primary')
    await expect(live).toHaveAttribute('href', /^https:\/\//)
    await expect(live).toHaveAttribute('target', '_blank')
    await expect(project.locator('.project__result')).not.toBeEmpty()
    await expect(project.locator('.project__stack li').first()).toBeVisible()
    await expect(project.locator('.project__visual [role="img"]')).toHaveAttribute(
      'aria-label',
      /.{30,}/
    )
  }

  const visuals = page.locator('#work .project__visual [role="img"]')
  await expect(visuals).toHaveCount(5)
  await expect(visuals.nth(1)).toHaveAttribute('aria-label', /FoilSim-RS.*wing.*airflow/i)

  const more = page.locator('#work .more__list li')
  await expect(more).toHaveCount(6)
  await expect(more.nth(0)).toContainText('NGPME')
  await expect(more.nth(5)).toContainText('Omnix Voice Assistant')

  const allProjects = page.locator('.more__all')
  await expect(allProjects).toHaveAttribute('href', 'https://github.com/chavansrikar')
})

test('about covers background, principles and toolbox honestly', async ({ page }) => {
  await open(page, 1440)

  const about = page.locator('#about')
  await expect(about).toContainText('Chavan Srikar')
  await expect(about).toContainText('Bhongir, Telangana')

  const facts = page.locator('.facts__row')
  await expect(facts).toHaveCount(4)
  await expect(about.locator('.facts')).toContainText('B.Tech CSE, ACE Engineering College')
  await expect(about.locator('.facts')).toContainText('AI & ML, Samskruti College')
  await expect(about.locator('.facts')).toContainText('AIML Dashers')

  const principles = page.locator('.principle')
  await expect(principles).toHaveCount(3)
  await expect(principles.locator('.principle__title')).toHaveText([
    'Start with the real problem',
    'Keep it simple to use',
    'Use AI with care',
  ])

  const groups = page.locator('.toolbox__group')
  await expect(groups).toHaveCount(4)
  await expect(page.locator('.toolbox__items li')).not.toHaveCount(0)

  await expect(about.locator('a[href="https://aimldashers.design"]').first()).toBeVisible()
})

test('recognition shows the NASA award, certificate and journey', async ({ page }) => {
  await open(page, 390, 844)

  const recognition = page.locator('#recognition')
  await expect(recognition).toContainText('First place at NASA Space Apps 2026.')
  await expect(recognition).toContainText('Team Ace Azael')
  await expect(recognition).toContainText('ATLAS Earth')
  await expect(recognition).toContainText('Warangal')

  const certificate = recognition.locator('.recognition__frame')
  await expect(certificate).toHaveAttribute('href', /nasa-space-apps-2026-first-place-1600\.webp$/)
  await expect(certificate).toHaveAttribute('target', '_blank')
  const certImg = certificate.locator('img')
  await certImg.scrollIntoViewIfNeeded()
  await expect
    .poll(() => certImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
    .toBe(true)
  await expect(certImg).toHaveAttribute('srcset', /800w.*1600w/)

  const journey = page.locator('.journey__item')
  await expect(journey).toHaveCount(6)
  await expect(journey.nth(0)).toContainText('First place, NASA Space Apps Challenge')
  await expect(journey.nth(4)).toContainText('Diploma in AI & Machine Learning')

  await expect(page.locator('.recognition__also')).toContainText('Infosys Springboard')
  await expect(page.locator('.recognition__also')).toContainText('83%')
})

test('every external link opens safely in a new tab and announces it', async ({ page }) => {
  await open(page, 1440)

  const links = page.locator('a[href^="http"]')
  const count = await links.count()
  expect(count, 'site links out to live projects and profiles').toBeGreaterThan(15)

  const details = await links.evaluateAll((els) =>
    els.map((el) => ({
      href: el.getAttribute('href') ?? '',
      target: el.getAttribute('target') ?? '',
      rel: el.getAttribute('rel') ?? '',
      label: `${el.getAttribute('aria-label') ?? ''} ${el.textContent ?? ''}`,
    }))
  )

  for (const link of details) {
    expect(link.href, 'link uses https').toMatch(/^https:\/\//)
    expect(link.target, `${link.href} opens a new tab`).toBe('_blank')
    expect(link.rel, `${link.href} is safe`).toContain('noopener')
    expect(link.rel, `${link.href} is safe`).toContain('noreferrer')
    expect(link.label, `${link.href} mentions the new tab`).toMatch(/opens in a new tab/i)
  }
})

test('every image loads and is described', async ({ page }) => {
  await open(page, 390, 844)
  const images = page.locator('main img')
  const count = await images.count()
  expect(count).toBeGreaterThanOrEqual(3)

  for (let i = 0; i < count; i++) {
    const image = images.nth(i)
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
      )
      .toBe(true)

    const described = await image.evaluate((img) => {
      if ((img.getAttribute('alt') ?? '').trim()) return true
      const wrapper = img.closest('[role="img"], a')
      return !!(
        wrapper?.getAttribute('aria-label')?.trim() ||
        wrapper?.hasAttribute('aria-hidden')
      )
    })
    expect(described, `image ${i + 1} has a description`).toBe(true)
  }
})

/* --------------------------------------------------------------------------
   Navigation & interactions
   -------------------------------------------------------------------------- */

test('desktop header links are real anchors and jump to sections', async ({ page }) => {
  await open(page, 1440)

  const links = page.locator('header .primary-nav a')
  await expect(links).toHaveCount(4)
  await expect(links).toHaveText(['Work', 'About', 'Recognition', 'Contact'])

  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))
  expect(hrefs).toEqual(['#work', '#about', '#recognition', '#contact'])

  await page.locator('header .primary-nav a[href="#about"]').click()
  await expect(page).toHaveURL(/#about$/)
  await expect(page.locator('#about')).toBeInViewport()

  const cta = page.locator('header .header__cta')
  await expect(cta).toBeVisible()
  await expect(cta).toHaveAttribute('href', '#contact')
})

test('mobile menu is an accessible dialog with focus trap, Escape and navigation', async ({
  page,
}) => {
  await open(page, 320, 568)

  const toggle = page.locator('.site-header .menu-toggle')
  await expect(page.locator('.primary-nav')).toBeHidden()
  await expect(toggle).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await toggle.click()
  const dialog = page.getByRole('dialog', { name: 'Site menu' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('body')).toHaveClass(/no-scroll/)
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused()

  for (let i = 0; i < 16; i++) {
    await page.keyboard.press('Tab')
    const inside = await page.evaluate(() => !!document.activeElement?.closest('#site-menu'))
    expect(inside, `focus stays in the menu after ${i + 1} tabs`).toBe(true)
  }

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(toggle).toBeFocused()
  await expect(page.locator('body')).not.toHaveClass(/no-scroll/)

  await toggle.click()
  await dialog.getByRole('link', { name: 'About' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#about$/)
  await expect(page.locator('#about')).toBeInViewport()
})

test('skip link is the first tab stop and jumps to main content', async ({ page }) => {
  await open(page, 1440)
  await page.keyboard.press('Tab')

  const skip = page.locator('.skip-link')
  await expect(skip).toBeFocused()
  await expect(skip).toHaveAttribute('href', '#main')
  const box = await skip.boundingBox()
  expect(box, 'skip link is visible when focused').not.toBeNull()
  expect(box!.y).toBeGreaterThanOrEqual(0)

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
  await expect(page.locator('main#main')).toBeVisible()
})

test.describe('contact', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('shows direct email, socials and a working copy button', async ({ page }) => {
    await open(page, 1440)
    const contact = page.locator('#contact')

    await expect(contact.locator('.contact__email')).toHaveAttribute(
      'href',
      'mailto:chavansrikar@gmail.com'
    )
    await expect(contact.locator('.contact__email')).toHaveText('chavansrikar@gmail.com')
    await expect(contact.locator('.socials-list li')).toHaveCount(4)
    await expect(contact).toContainText('Open to new projects')

    const status = contact.getByRole('status')
    await expect(status).toBeVisible()
    await expect(status).toHaveText(/copy/i)

    const button = contact.locator('.contact__actions button')
    await button.scrollIntoViewIfNeeded()
    await button.click()

    await expect(status).toHaveText(/copied/i)
    await expect(button).toHaveText(/copied/i)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'chavansrikar@gmail.com'
    )
  })
})

/* --------------------------------------------------------------------------
   Quality guards: text visibility, overlap, metadata
   -------------------------------------------------------------------------- */

async function settle(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.floor(window.innerHeight * 0.75))
    const bottom = document.documentElement.scrollHeight
    for (let y = 0; y <= bottom; y += step) {
      window.scrollTo(0, y)
      await new Promise<void>((resolve) => setTimeout(resolve, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(350)
}

const DECORATIVE = '[role="img"], [role="img"] *, [aria-hidden="true"], [aria-hidden="true"] *, .sr-only, [hidden], script, style'

for (const width of [320, 1440]) {
  test(`meaningful text is fully visible and separated at ${width}px`, async ({ page }) => {
    await open(page, width)
    await settle(page)

    const problems = await page.evaluate((decorative) => {
      const issues: string[] = []
      const label = (el: Element) => {
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 44)
        return `<${el.tagName.toLowerCase()}> "${text}"`
      }

      const meaningful = [...document.querySelectorAll<HTMLElement>(
        'main h1, main h2, main h3, main h4, main p, main li, main dt, main dd, main .btn, footer p, footer a'
      )].filter((el) => !el.closest(decorative))

      for (const el of meaningful) {
        if (!(el.textContent || '').trim()) continue
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') continue
        if (el.getClientRects().length === 0) continue

        const clamp = style.getPropertyValue('-webkit-line-clamp').trim()
        if (clamp && clamp !== 'none' && Number.parseInt(clamp, 10) > 0) {
          issues.push(`line-clamp:${clamp} on ${label(el)}`)
        }

        const hidesVertical = style.overflowY === 'hidden' || style.overflowY === 'clip'
        if (hidesVertical && el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2) {
          issues.push(`clipped by overflow:hidden (${el.scrollHeight} > ${el.clientHeight}) on ${label(el)}`)
        }

        const box = el.getBoundingClientRect()
        let ancestor = el.parentElement
        while (ancestor && ancestor !== document.body) {
          const ancestorStyle = getComputedStyle(ancestor)
          const clips = ancestorStyle.overflowY === 'hidden' || ancestorStyle.overflowY === 'clip'
          if (clips && !ancestor.matches(decorative)) {
            const parentBox = ancestor.getBoundingClientRect()
            if (box.bottom > parentBox.bottom + 6 || box.top < parentBox.top - 6) {
              issues.push(`clipped by <${ancestor.tagName.toLowerCase()}> overflow:hidden on ${label(el)}`)
              break
            }
          }
          ancestor = ancestor.parentElement
        }
      }

      const blocks = [...document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main p, footer p')]
        .filter((el) => !el.closest(decorative))
        .filter((el) => (el.textContent || '').trim())
        .filter((el) => {
          const style = getComputedStyle(el)
          return style.display !== 'none' && style.visibility !== 'hidden' && el.getClientRects().length > 0
        })
        .map((el) => ({ el, box: el.getBoundingClientRect() }))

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
              `${label(a.el)} overlaps ${label(b.el)} by ${Math.round(overlapX)}x${Math.round(overlapY)}px`
            )
          }
        }
      }

      return issues
    }, DECORATIVE)

    expect(problems).toEqual([])
  })
}

test('head declares the new identity, crab dark theme and Person JSON-LD', async ({ page }) => {
  const response = await page.request.get('/')
  expect(response.ok(), 'index.html is served').toBe(true)
  const html = await response.text()

  const head = await page.evaluate((markup) => {
    const doc = new DOMParser().parseFromString(markup, 'text/html')
    const metaContent = (key: string) =>
      [...doc.querySelectorAll('meta')]
        .find(
          (el) =>
            (el.getAttribute('name') ?? '').trim().toLowerCase() === key ||
            (el.getAttribute('property') ?? '').trim().toLowerCase() === key
        )
        ?.getAttribute('content') ?? ''
    const canonical =
      [...doc.querySelectorAll('link')]
        .find((el) =>
          (el.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes('canonical')
        )
        ?.getAttribute('href') ?? ''
    let person: Record<string, unknown> | null = null
    for (const el of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const data = JSON.parse(el.textContent ?? '')
        const types = Array.isArray(data?.['@type']) ? data['@type'] : [data?.['@type']]
        if (types.some((type: unknown) => String(type).toLowerCase() === 'person')) {
          person = data
          break
        }
      } catch {
        // ignore invalid blocks
      }
    }
    return {
      lang: doc.documentElement.getAttribute('lang') ?? '',
      title: doc.title,
      description: metaContent('description'),
      theme: metaContent('theme-color').trim(),
      scheme: metaContent('color-scheme').trim(),
      canonical: canonical.trim(),
      ogImage: metaContent('og:image').trim(),
      ogWidth: metaContent('og:image:width').trim(),
      ogHeight: metaContent('og:image:height').trim(),
      person,
    }
  }, html)

  expect(head.lang).toBe('en')
  expect(head.title).toContain('Chavan Srikar')
  expect(head.title).toContain('Software Developer & AI Engineer')
  expect(head.title).not.toContain('AI-Native')
  expect(head.description).toContain('Chavan Srikar')
  expect(head.description).toContain('Rust')
  expect(head.description).not.toContain('AI-Native')
  expect(head.description.length).toBeGreaterThan(80)

  const hex = head.theme.match(/^#([0-9a-f]{6})$/i)
  expect(hex, 'theme-color is a 6-digit hex colour').not.toBeNull()
  const channels = (hex![1].match(/.{2}/g) ?? []).map((pair) => Number.parseInt(pair, 16))
  const iron = [21, 16, 13]
  iron.forEach((value, i) => {
    expect(Math.abs(channels[i] - value), 'theme-color is dark warm iron').toBeLessThanOrEqual(8)
  })
  expect(channels[0], 'theme is warm iron, not neutral grey').toBeGreaterThan(channels[2])
  expect(head.scheme.toLowerCase()).toContain('dark')
  expect(head.canonical).toBe('https://chavansrikar.github.io/portfolio/')
  expect(head.ogImage).toMatch(/^https:\/\/chavansrikar\.github\.io\/portfolio\/og-image\.jpg$/)
  expect(head.ogWidth).toBe('1200')
  expect(head.ogHeight).toBe('630')

  expect(head.person, 'Person JSON-LD exists').not.toBeNull()
  expect(head.person?.['name']).toBe('Chavan Srikar')
  expect(head.person?.['jobTitle']).toBe('Software Developer & AI Engineer')
  expect(String(head.person?.['award'] ?? '')).toMatch(/NASA Space Apps Challenge 2026/)
  expect(head.person?.['knowsAbout']).toContain('Rust')
})
