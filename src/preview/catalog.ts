/**
 * catalog — the 30 numbered animations shown on the motion preview page.
 *
 * Conveys: one source of truth for the visual review gallery. The numbers
 * match the shortlist shared in chat so picks map one-to-one; live demos
 * live in demos.tsx and both Nova tiers live in NovaPortrait.tsx.
 */

export type GroupKey = 'realtime' | 'ambient' | 'hover' | 'oneshot'
export type LagLevel = 'high' | 'medium' | 'low'
export type Verdict = 'Optimize' | 'Cut candidate' | 'Trim' | 'Keep' | 'Optional'

export type PreviewAnimation = {
  id: number
  group: GroupKey
  title: string
  where: string
  trigger: string
  cost: string
  lag: LagLevel
  verdict: Verdict
}

export type PreviewGroup = {
  key: GroupKey
  range: string
  label: string
  title: string
  blurb: string
}

export const groups: PreviewGroup[] = [
  {
    key: 'realtime',
    range: '1–7',
    label: 'A · Real-time',
    title: 'Real-time canvas & page-wide',
    blurb:
      'The only animations that can realistically cause lag. Nova is the heavy one; Lenis and the hero glyph field are continuous loops.',
  },
  {
    key: 'ambient',
    range: '8–14',
    label: 'B · Ambient',
    title: 'Always-on ambient loops',
    blurb:
      'Cheap loops that keep the page feeling alive: typewriter, blinking cursors, scroll progress, clock and a few CSS pulses.',
  },
  {
    key: 'hover',
    range: '15–21',
    label: 'C · Hover / tap',
    title: 'Hover, tap & click feedback',
    blurb:
      'Micro-interactions that only run while you are touching them. Desktop-only ones stay flat on phones, just like on the real site.',
  },
  {
    key: 'oneshot',
    range: '22–30',
    label: 'D · One-shot',
    title: 'Entrances, reveals & UI transitions',
    blurb:
      'Run once per view or per interaction: boot screen, scroll reveals, section headers, counters, filters, dialogs and form feedback.',
  },
]

export const previewAnimations: PreviewAnimation[] = [
  {
    id: 1,
    group: 'realtime',
    title: 'Nova portrait galaxy',
    where: 'Hero portrait',
    trigger: 'Hover / tap wakes the starfield; click or tap fires a supernova',
    cost:
      'High. Current loop draws ~2,700 sprites/frame on desktop (~2,100 phone) with fresh gradients every frame at uncapped rAF. Optimized candidate drops to ~1,300 (~1,000 phone), caps 30fps and blits cached gradients.',
    lag: 'high',
    verdict: 'Optimize',
  },
  {
    id: 2,
    group: 'realtime',
    title: 'Lenis smooth scroll',
    where: 'Whole page · desktop fine-pointer only',
    trigger: 'Every wheel / trackpad scroll (continuous rAF for the whole visit)',
    cost:
      'Low–medium. A permanent animation loop that interpolates wheel input; can feel floaty or heavy on slower laptops. Already skipped on touch and reduced motion.',
    lag: 'medium',
    verdict: 'Cut candidate',
  },
  {
    id: 3,
    group: 'realtime',
    title: 'Hero ASCII glyph field',
    where: 'Hero right half · desktop only',
    trigger: 'Always running while the hero is visible; pointer adds halo, trail and scan band',
    cost:
      'Low–medium. 30fps with a cached dot atlas and ≤12 motes. Hidden on phones, though its rAF callback still ticks in the background.',
    lag: 'medium',
    verdict: 'Cut candidate',
  },
  {
    id: 4,
    group: 'realtime',
    title: 'SkillTile ASCII hover field',
    where: 'Skills tiles',
    trigger: 'Hover / tap one tile; starts a rAF loop for that tile only',
    cost:
      'Medium only while active: enter ripple, pointer glyph field, up to 80 particles, logo magnet and tile lift. Releases on leave or after the touch timer.',
    lag: 'medium',
    verdict: 'Keep',
  },
  {
    id: 5,
    group: 'realtime',
    title: 'AnsiPhoto dither dissolve',
    where: 'About flag photo',
    trigger: 'Hover / tap dissolves the photo into ANSI characters',
    cost:
      'Low–medium, hover only: cached base canvas + moving dither band at ~12.5fps, 650ms opacity fade, photo zoom and scanline brackets.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 6,
    group: 'realtime',
    title: 'AsciiArt scramble + shimmer',
    where: 'Posts ASCII illustration',
    trigger: 'Scramble on load / post selection; random-glyph shimmer at 60fps + CSS wave while hovered',
    cost:
      'Medium while hovered: React state re-renders the art on every frame for random glyphs. The per-line CSS wave runs whenever Posts is mounted.',
    lag: 'medium',
    verdict: 'Trim',
  },
  {
    id: 7,
    group: 'realtime',
    title: 'WebGL Globe',
    where: 'Exploration · ATLAS Earth',
    trigger: 'Drag, arrow keys or Reset — drawn on demand, no idle loop',
    cost:
      'Low: a single WebGL canvas only redraws when you move it. Falling back to a flat gradient if WebGL is unavailable.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 8,
    group: 'ambient',
    title: 'Hero proof typewriter + cursor blink',
    where: 'Hero project-wins line',
    trigger: 'Timed loop types / deletes the six verified project wins; cursor blinks on a CSS step',
    cost: 'Low: one timeout at a time, no animation frame loop. Freezes to the first win on reduced motion.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 9,
    group: 'ambient',
    title: 'Blinking “live” chips & dots',
    where: 'Section headers, MissionLog prompt, Boot corner',
    trigger: 'Continuous CSS opacity step (1.05s)',
    cost: 'Low: opacity-only one-liners on a handful of small elements.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 10,
    group: 'ambient',
    title: 'Navbar progress + active dot',
    where: 'Navbar · also the rail at the top of this preview page',
    trigger: 'Page scroll updates the spring progress rail; active chip slides with a layout spring',
    cost: 'Low: one spring + transform updates per scroll frame; scroll-spy reads section offsets passively.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 11,
    group: 'ambient',
    title: 'Hero scroll parallax',
    where: 'Hero headline, glow and pixel name',
    trigger: 'Scroll position drives translate, fade and scale',
    cost: 'Low: transform / opacity motion values only; frozen at rest on reduced motion.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 12,
    group: 'ambient',
    title: 'Footer IST clock + pulse',
    where: 'Footer brand column',
    trigger: '1s interval updates the time; availability dot pulses continuously',
    cost: 'Low: tiny timer that keeps running even when the footer is offscreen; pulse ring is CSS.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 13,
    group: 'ambient',
    title: 'Journey node pulse + glow dot',
    where: 'Journey timeline active milestone',
    trigger: 'Infinite pulse ring + glow-dot box-shadow on the current entry',
    cost: 'Low: box-shadow animation on two tiny elements.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 14,
    group: 'ambient',
    title: 'Post art line wave',
    where: 'Posts ASCII illustration',
    trigger: 'Every line floats up and down with CSS ascii-wave while Posts is mounted',
    cost: 'Low CPU: compositor transforms, but it never stops while the section is mounted. Can go if Posts hover is trimmed.',
    lag: 'low',
    verdict: 'Trim',
  },
  {
    id: 15,
    group: 'hover',
    title: 'ProfileCard tilt + ASCII wrap',
    where: 'Hero portrait card',
    trigger: 'Spring 3D tilt on desktop pointer; four ASCII strips slide in once on scroll',
    cost: 'Low: motion values updated through rAF, no continuous loop. Includes live Nova; tilt is skipped on touch.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 16,
    group: 'hover',
    title: 'TiltCard 3D tilt',
    where: 'Builds + Projects cards',
    trigger: 'Desktop pointer movement rotates the card up to 6–7°',
    cost: 'Low–medium: JS pointermove writes CSS custom properties per event; disabled on touch and reduced motion.',
    lag: 'medium',
    verdict: 'Cut candidate',
  },
  {
    id: 17,
    group: 'hover',
    title: 'Magnetic buttons',
    where: 'Hero CTAs, Navbar socials, Contact submit',
    trigger: 'Desktop pointer pulls the wrapper toward the cursor',
    cost: 'Low: rAF easing loop starts on move and stops once settled; disabled on touch and reduced motion.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 18,
    group: 'hover',
    title: 'Button sheen + elastic pop',
    where: 'Every shared Button',
    trigger: 'Hover sweeps a highlight once and plays a 420ms elastic scale pop',
    cost: 'Low: one-shot anime.js tween per pointer enter; sheen is a CSS transform transition.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 19,
    group: 'hover',
    title: 'Card lifts + ASCII corners',
    where: 'Builds, Projects, Journey, About, Philosophy, MissionLog, Contact, nav',
    trigger: 'Hover / focus lifts the card, reveals corner brackets, tilts icons and nudges arrows',
    cost: 'Very low: CSS transforms and opacity transitions only.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 20,
    group: 'hover',
    title: 'Pixel name click wave',
    where: 'Hero pixel name (CHAVAN SRIKAR)',
    trigger: 'Click / tap / Enter replays a centre-out letter wave via anime.js',
    cost: 'Low: one 360ms timeline, loads on demand and reverts cleanly. Letters drop in from #25.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 21,
    group: 'hover',
    title: 'ShowMore scan sweep',
    where: '“Show more” chips · Skills, Builds, Projects, Github',
    trigger: 'Plays once when the chip mounts (1.8s delayed sweep)',
    cost: 'Low: one-shot transform gradient on a span, hidden under reduced motion.',
    lag: 'low',
    verdict: 'Optional',
  },
  {
    id: 22,
    group: 'oneshot',
    title: 'ASCII boot screen',
    where: 'First visit per session (or ?boot)',
    trigger: '20fps full-screen glyph rain, block progress + shimmer, typed log, falling letters, exit fade',
    cost: 'Medium for ~1.4–2.2s total including the 360ms exit, then gone for the session. Session storage skips repeats.',
    lag: 'medium',
    verdict: 'Keep',
  },
  {
    id: 23,
    group: 'oneshot',
    title: 'Scroll reveals',
    where: 'Reveal / RevealGroup site-wide + MissionLog, Github, Impact, Contact cards',
    trigger: 'Fade + 28px lift + stagger once when scrolled into view',
    cost: 'Low: one-shot opacity/transform tween per element, then no work.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 24,
    group: 'oneshot',
    title: 'Section headers & dividers',
    where: 'Every Section + AsciiDivider',
    trigger: 'Number / eyebrow scramble, heading lift, rule draw and divider chip elastic pop on scroll',
    cost: 'Low: rAF only while the ≤750ms scramble runs, plus short one-shot tweens.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 25,
    group: 'oneshot',
    title: 'Hero entrance',
    where: 'Hero copy, CTAs and pixel name',
    trigger: 'Staggered fade / lift on load; pixel-name letters drop in after the boot clears',
    cost: 'Low: one-shot staggered tweens; letters wait hidden until the boot finishes.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 26,
    group: 'oneshot',
    title: 'Journey timeline draw',
    where: 'Journey section',
    trigger: 'Vertical line grows 1.8s, milestones stagger in, cards tilt in and lift on hover',
    cost: 'Low–medium: short one-shot sequence; only the hover lift remains after scroll.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 27,
    group: 'oneshot',
    title: 'Counters / odometer',
    where: 'Impact stats (and About mini-stats)',
    trigger: 'Numbers count up with anime.js outExpo when scrolled into view',
    cost: 'Low: one 1.9s tween per metric, then static text.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 28,
    group: 'oneshot',
    title: 'Filter + list transitions',
    where: 'Skills, Builds, Projects, Posts, Github',
    trigger: 'Active pill spring, layout glide, card enter / exit, post art swap, loading skeleton pulse',
    cost: 'Low–medium: runs only on filter clicks and data load; Github skeleton pulse stops once loaded.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 29,
    group: 'oneshot',
    title: 'Overlays & dialogs',
    where: 'Command palette, mobile drawer, project case-study modal, skill dialog',
    trigger: 'Backdrop fades, panel scales / slides in, drawer items stagger',
    cost: 'Low: only active while open; reduced motion collapses durations.',
    lag: 'low',
    verdict: 'Keep',
  },
  {
    id: 30,
    group: 'oneshot',
    title: 'Contact feedback',
    where: 'Contact form, copy-email and social cards',
    trigger: 'Copied confirmation, sending spinner, status panel fade, social card hover lift',
    cost: 'Low: small state tweens and CSS transitions only.',
    lag: 'low',
    verdict: 'Keep',
  },
]
