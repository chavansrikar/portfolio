# Chavan Srikar — Portfolio

An animated, fully responsive portfolio for **Chavan Srikar — AI-Native Software
Engineer**. Built from verified public GitHub and LinkedIn activity, with content
centralised in `src/data/site.ts`. A minimal four-cell Highlights ledger sits
directly under the hero; below it, sections cover the engineering philosophy and
AI-native workflow, NASA Space Apps work, a PianoLab case study, builds, toolkit,
tiered technical interests, selected work, journey, writing, code and contact.

**Live site:** https://chavansrikar.github.io/portfolio/

---

## Highlights

| Feature | Detail |
|---|---|
| **ASCII art engine** | Custom 5×6 block font renders the name, headings and decorative panels as real characters. |
| **ASCII skill tiles** | Every technology has its own hand-drawn ASCII illustration. Hovering scrambles the glyphs, draws a progress arc and sprays characters outward — driven by `anime.js`. |
| **Nova portrait hover** | The profile photo stays natural at rest. On hover a `<canvas>` overlay turns its sampled pixels into thousands of colorful glowing particles: around the pointer they spiral into a tilted accretion disk with iridescent ribbons around a newborn star, while the rest of the portrait shimmers like stardust. Clicking fires a supernova kick; leaving unwinds every particle home. Works on tap for touch devices. |
| **ASCII hover panels** | Decorative panels glitch-scramble their glyphs on hover, driven by `anime.js`. |
| **ASCII posts feed** | Every LinkedIn post has its own hand-drawn ASCII illustration that scrambles and re-settles when you switch to it. |
| **Anime.js** | Every counter, reveal, cross-fade and hover tween runs through `anime.js` v4. |
| **Framer Motion** | Scroll-linked reveals, layout animations, spring physics and 3D tilt. |
| **Lenis** | Smooth inertial scrolling. |
| **ASCII grid field** | A dot-grid canvas in the hero: ambient glyphs drift and brighten around the cursor, capped at 30fps and disabled under reduced motion. |
| **Live GitHub feed** | The open-source section fetches the GitHub REST API at runtime and falls back to a bundled snapshot when offline. |
| **Theme** | NASA-style cream grid paper (`#f6f3e7`), near-black ink (`#0b0b0b`) and hard-edged crab-shell red accents (`#e2462f`); deep crab (`#bf3620`) is reserved for the hero name and navbar logo. |
| **Feature notes + edit mode** | Every component file opens with a note on what it conveys. Opening the site with `?edit` lets you click any feature to read its intent and edit its text inline; drafts stay in your browser and export as JSON. |
| **Verified hero proof line** | A static terminal line under the hero headline names the flagship proof — pdflo's 72 free tools under the MIT open-source license — instead of generic role labels. The complete phrase renders immediately (no typewriter or cursor), stays on one line at 320 px and aligns with the headline. |
| **Highlights ledger** | A four-cell ruled strip under the hero links the highest-impact proof — NASA Space Apps 1st place, VBYLD 2026 state selection, Budget Quest 83% and 45 GitHub stars — to its evidence. |
| **Progressive disclosure** | On phones, Builds, Projects, GitHub repos and Journey start with a short list behind a 44 px Show more chip; Journey filters reset it. Exploration opens Implemented and discloses learning/next tiers on tap. Desktop keeps every entry open. |
| **Mobile-first** | Every hover effect also works on touch via tap. 44 px tap targets, 16 px inputs up to desktop (no iOS zoom), safe-area insets, landscape handling, lighter canvases on phones and a 390×844 height budget guarded by tests. |
| **Accessibility** | Semantic landmarks, focus-visible rings, `prefers-reduced-motion` support, ARIA labels and a keyboard-friendly mobile drawer. |

---

## Stack

- **React 19** + **TypeScript** (strict)
- **Vite 8** — build tooling
- **Tailwind CSS v4** — styling, via the `@tailwindcss/vite` plugin
- **Framer Motion** — animation
- **anime.js v4** — imperative tweens, counters, glitch effects
- **Lenis** — smooth scroll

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
npm test           # unit tests (Vitest) — ASCII engine, assets, content data
npm run test:e2e   # browser tests (Playwright) — responsive + interactions
npm run test:all   # both suites
```

The browser suite boots the dev server on port 4273 (configured in
`playwright.config.ts`). `tests/portfolio.spec.ts`, `tests/hover-lab.spec.ts`
and `tests/motion-preview.spec.ts` check desktop and phone layouts, hover
effects, the ⌘K palette, journey filters, skill dialogs, deep-link copy
buttons and the mobile drawer. `tests/mobile.spec.ts` adds an 8-viewport
phone/tablet/landscape matrix (320–844px), a 44 px touch-target audit with
16 px inputs, progressive-disclosure taps, real touch flows, a motion-on
stability check of the static hero proof line at 320–390px and the 390×844 page-height
guard. Install Chromium once with
`npx playwright install chromium` if it is not already cached.

---

## Interactions

- **⌘K / Ctrl+K** — command palette for sections, live builds and social links;
  arrow keys and Enter work, Escape closes. Also reachable from the navbar and
  the mobile drawer.
- **Journey filters** — narrow the timeline to Education, Achievements,
  Certifications or Experience.
- **Skill tiles** — tap or click any tile for a short note on where that tool
  is used, plus a familiarity bar.
- **Section `#` glyph** — copies a deep link to that section.
- All new UI respects `prefers-reduced-motion` and keeps 44 px touch targets
  (only the four inline typographic hero links stay compact, per the WCAG
  inline-link exception).

The palette is NASA-style grid paper in crab colours: cream (`#f6f3e7`) with a
subtle CSS repeating-line grid, near-black ink (`#0b0b0b`) for text, glyphs,
borders and hard shadows, and crab-shell red (`#e2462f`) for highlights. Deep
crab (`#bf3620`) is used only for the hero name and the navbar monogram. No
phosphor green, purple or teal ink remains, and the paper grid needs no image
files or network calls.

A compact **theme switcher** in the navbar toggles between two looks:
- **Paper** (default) — the richer cream grid-paper theme above with
  crab-shell red accents.
- **Terminal** — dark iron canvas (`#15100d`), warm dark panels, cream ink and
  coral (`#ff9b81`) ASCII with crab-red highlights. The choice is stored in
  `localStorage` and applied before paint.

Motion is opt-in: anime.js name waves, the four-side profile wrap, card hovers
and scroll-drawn rules all skip themselves under `prefers-reduced-motion`.

---

## Deploying to GitHub Pages (free)

Deployment is automated with **GitHub Actions** — push to `main` and the
site goes live. No paid hosting involved.

### 1. Create the repository

```bash
git init -b main
git remote add origin https://github.com/chavansrikar/portfolio.git
git add .
git commit -m "Initial commit — animated portfolio"
git push -u origin main
```

### 2. Enable Pages

In the repository:

**Settings → Pages → Build and deployment → Source → GitHub Actions**

### 3. Set the base path

The workflow reads the `VITE_BASE_PATH` repository variable:

| Repository type | `VITE_BASE_PATH` |
|---|---|
| Project page — `chavansrikar.github.io/portfolio/` | `/portfolio/` |
| User page — `chavansrikar.github.io/` | `/` |

Add it under **Settings → Secrets and variables → Actions → Variables**.
If it is not set the workflow defaults to `/`, so add it when using a
project page.

The workflow file lives at `.github/workflows/deploy.yml` and:

1. checks out the repo,
2. installs dependencies with `npm ci`,
3. runs `npm run build`,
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
├── index.html              # head metadata + Person JSON-LD
├── public/
│   ├── avatar.jpg          # square crop (social / fallback)
│   ├── profile-full.jpg    # main portrait (3:4, also .webp)
│   ├── portrait-alt.jpg    # outdoor shot used in the About section (also .webp)
│   ├── og-card.jpg         # 1200×630 social share card (link previews)
│   ├── 404.html            # cream grid-paper GitHub Pages fallback
│   ├── robots.txt
│   ├── sitemap.xml         # canonical root URL only
│   └── favicon.svg
├── src/
│   ├── data/site.ts        # ALL content — edit this to update the site
│   ├── lib/ascii.ts        # ASCII block font + decorative art
│   ├── fonts.css           # self-hosted Inter / JetBrains Mono / Space Grotesk
│   ├── index.css           # cream grid-paper tokens + custom utilities
│   ├── hooks/
│   ├── components/
│   │   ├── Hero / Impact / About / Philosophy / Exploration / MissionLog / PianoFeature
│   │   ├── Builds / Skills / Projects / Journey / Posts / Github / Contact / Footer
│   │   ├── Navbar.tsx / CommandPalette.tsx / AsciiBoot.tsx
│   │   ├── NovaPortrait.tsx    # photo → particle galaxy on hover
│   │   ├── AnsiPhoto.tsx / AnsiNoise.tsx  # sampled photo in About
│   │   ├── AsciiGridField.tsx  # hero dot-grid canvas
│   │   ├── ProfileCard.tsx     # passport portrait card
│   │   └── ui/                 # Button, Marquee, TiltCard, Counter, Section, …
│   └── main.tsx
├── tests/
│   ├── portfolio.spec.ts   # Playwright end-to-end suite
│   ├── mobile.spec.ts      # phone matrix, 44px targets, touch flows, height budget
│   └── hover-lab.spec.ts / motion-preview.spec.ts
└── .github/workflows/deploy.yml
```

---

## Updating the content

Everything editable lives in **`src/data/site.ts`** — profile, hero proof, stats,
skills, projects (including the open-source pdflo / PDFNest build), timeline,
achievements and the GitHub fallback snapshot.
No component edits are needed for routine updates.

To swap the profile photo, replace `public/avatar.jpg` (square) and both
`public/profile-full.jpg` / `public/profile-full.webp` (3:4 portrait, the .webp
is preloaded in `index.html`). The particle-galaxy portrait effect samples
whatever image is in place, so it needs no code change.

### Feature notes and inline editing (`?edit`)

Every component file starts with a short comment describing what the feature is
meant to convey. The same notes live in **`src/data/annotations.ts`**, keyed to
markup through `data-annotate` attributes on each feature.

Open the site with **`?edit`** appended to the URL (for example
`http://localhost:5173/?edit` or
`https://chavansrikar.github.io/portfolio/?edit`):

1. Click any highlighted feature to open its note — what it conveys and why it
   exists.
2. Write what you want in **Your direction for this feature** (plain textarea,
   always works): what it should say, show or feel like, and what should
   change, stay or go. It autosaves as you type.
3. Optionally click text inside the feature to edit it inline. `Enter` saves,
   `Esc` cancels, and pasted text is inserted without markup.
4. Drafts and notes are stored in `localStorage` in that browser only
   (`portfolio-edit-overrides-v1` and `portfolio-edit-feedback-v1`) and text
   drafts reapply on future visits (even without `?edit`).
5. **Copy notes** copies a Markdown summary of every direction note and text
   edit — paste it into chat to hand the feedback over. **Export JSON**
   downloads the same information with feature ids, element paths, originals
   and updates so it can be baked into `src/data/site.ts` or the relevant
   component. **Reset** clears both text edits and notes.

Normal visitors never download the edit overlay; it is lazy-loaded only when
`?edit` is present or local drafts exist.

---

## Licence

MIT
