# Chavan Srikar — Portfolio

A mobile-first, editorial portfolio for **Chavan Srikar — Software Developer &
AI Engineer**. It is written in plain language for non-technical visitors:
who he is, what he builds, proof of his work, how he works and how to get in
touch. All content is centralised in `src/data/site.ts`.

**Live site:** https://chavansrikar.github.io/portfolio/

---

## Design

- **Rust theme** — dark iron background (`#15100D`), warm cream text
  (`#F5EDE2`) and Rust orange accents (`#E0562C` graphics, `#B7410E` buttons,
  `#FF9C6E`/`#FFA176` highlights on dark, all contrast-checked for small text).
  Rounded cards, pills and quiet borders; the project illustrations keep their
  own light paper palette so each one still reads like a mini screenshot.
- **Editorial typography** — self-hosted **Inter**, **Space Grotesk** and
  **JetBrains Mono** (bundled locally, no Google Fonts requests).
- **Lightweight** — React and React DOM are the only runtime dependencies.
  No animation, smooth-scroll or CSS framework libraries.
- **Mobile-first** — designed for 320 px wide screens first and checked at
  320, 390, 768, 1024 and 1440 px with no horizontal overflow. The profile
  photo leads the hero on both phones and desktops.
- **Accessible** — semantic landmarks, skip link, visible focus rings,
  keyboard-trapped mobile menu, described images and `prefers-reduced-motion`
  support.

### Sections

| Section | What it shows |
|---|---|
| Header | Sticky nav with a full-screen mobile menu. |
| Hero | Portrait first, then one-line pitch, short intro, award chip and two next steps. |
| Stats strip | Four plain-language numbers (NASA win, live products, GitHub projects, tools shared). |
| Services | Three cards: websites & web apps, AI tools, data made easy. |
| Selected work | Five flagship projects with bespoke CSS/HTML visuals, a one-line pitch, outcome and stack tags — including **FoilSim-RS**, a Rust → WebAssembly airfoil wind tunnel — plus six more projects. |
| About | Short bio, quick facts, three working principles and a four-group toolbox (including Rust and WebAssembly). |
| Recognition | NASA Space Apps 2026 first place, certificate image, key details and a short education and leadership timeline. |
| Contact | Direct email with a copy button, what to include in a message, and four social links. |
| Footer | Minimal sign-off and back-to-top link. |

---

## Stack

- **React 19** + **TypeScript** (strict)
- **Vite 8** — build tooling
- **Plain CSS** — design tokens, CSS custom properties, container queries and
  subtle CSS-only transitions, split into partials under `src/styles/`
- **Vitest** — unit tests for content and asset helpers
- **Playwright** — end-to-end layout, accessibility and interaction checks

---

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build locally
npm run typecheck  # TypeScript only
npm test           # unit tests (Vitest) — content invariants + asset helper
npm run test:e2e   # browser tests (Playwright)
npm run test:all   # both suites
```

The browser suite boots the dev server on port 4273 (configured in
`playwright.config.ts`) and covers no horizontal overflow at five widths,
plain-language content and links, mobile menu focus trap / Escape / navigation,
the skip link, the copy-email button, image loading, text overlap/clipping
guards and page metadata. Install Chromium once with
`npx playwright install chromium` if it is not already cached.

---

## Interactions

- **Mobile menu** — opens as a full-screen accessible dialog rendered via a
  portal, traps focus, closes on Escape, breakpoint resize or link selection,
  and locks background scrolling while open.
- **Copy email** — copies `chavansrikar@gmail.com` using the Clipboard API
  with a textarea fallback, and announces the result through a live region.
- **Motion** — hover lifts, fades, the FoilSim airflow dashes and transitions
  are pure CSS and are disabled under `prefers-reduced-motion: reduce`.

---

## Deploying to GitHub Pages (free)

Deployment is automated with **GitHub Actions** — push to `main` and the
site goes live. No paid hosting involved.

### 1. Enable Pages

In the repository:

**Settings → Pages → Build and deployment → Source → GitHub Actions**

### 2. Set the base path

The workflow reads the `VITE_BASE_PATH` repository variable:

| Repository type | `VITE_BASE_PATH` |
|---|---|
| Project page — `chavansrikar.github.io/portfolio/` | `/portfolio/` |
| User page — `chavansrikar.github.io/` | `/` |

Add it under **Settings → Secrets and variables → Actions → Variables**.
If it is not set the workflow defaults to `/`, so add `/portfolio/` when using
a project page. All public asset paths go through the `asset()` helper in
`src/lib/assets.ts` so they resolve correctly under either base path.

The workflow file lives at `.github/workflows/deploy.yml` and:

1. checks out the repo,
2. installs dependencies with `npm ci`,
3. runs `npm run build` with `VITE_BASE_PATH`,
4. uploads `dist/` as the Pages artifact,
5. deploys it to GitHub Pages.

Every push to `main` triggers a fresh deploy — the live URL stays
`https://chavansrikar.github.io/portfolio/`.

> A `404.html` is bundled so deep links fall back gracefully on GitHub
> Pages. To attach a custom domain, add a `public/CNAME` file containing
> your domain and point your DNS at GitHub Pages.

---

## Project structure

```
portfolio/
├── index.html              # head metadata, OG tags + Person JSON-LD
├── public/
│   ├── portrait-alt.webp   # hero portrait (900×1125)
│   ├── earth/blue-marble.jpg
│   ├── nasa-space-apps-2026-first-place-{800,1600}.webp
│   ├── og-image.jpg        # social share card (1200×630)
│   ├── 404.html            # Rust-themed GitHub Pages fallback
│   ├── robots.txt
│   ├── sitemap.xml         # canonical root URL only
│   └── favicon.svg
├── src/
│   ├── data/site.ts        # ALL content — edit this to update the site
│   ├── data/site.test.ts   # content invariants
│   ├── lib/assets.ts       # base-path-aware public asset helper (+ tests)
│   ├── fonts.css           # self-hosted Inter / Space Grotesk / JetBrains Mono
│   ├── index.css           # imports the style partials
│   ├── styles/             # base, header, hero, services, work, visuals,
│   │                       # about, recognition, contact, footer
│   ├── components/
│   │   ├── Header.tsx      # sticky header + portal mobile menu
│   │   ├── Hero.tsx
│   │   ├── Services.tsx
│   │   ├── Work.tsx
│   │   ├── ProjectVisual.tsx  # bespoke CSS/HTML project visuals
│   │   ├── About.tsx
│   │   ├── Recognition.tsx
│   │   ├── Contact.tsx     # direct email + copy button
│   │   ├── Footer.tsx
│   │   └── Icons.tsx
│   ├── App.tsx
│   └── main.tsx
├── tests/portfolio.spec.ts # Playwright end-to-end suite
└── .github/workflows/deploy.yml
```

---

## Updating the content

Everything editable lives in **`src/data/site.ts`** — profile, links, stats,
services, flagship projects, more projects, facts, principles, toolbox, award
and journey. No component edits are needed for routine updates.

- **Portrait** — replace `public/portrait-alt.webp` (it is preloaded in
  `index.html` as `portrait-alt.webp`).
- **Project visuals** — the five flagship illustrations (including the FoilSim-RS
  airfoil wind tunnel) are handcrafted CSS/HTML/SVG in
  `src/components/ProjectVisual.tsx` styled in `src/styles/visuals.css`
  (container query units keep them crisp at any size).
- **Share image** — replace `public/og-image.jpg` (1200×630) and update the
  `og:image` URL in `index.html` if the path changes.

---

## Licence

MIT
