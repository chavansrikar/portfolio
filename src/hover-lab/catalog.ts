/**
 * catalog — the 20 world-famous hover patterns shown in the Hover Lab.
 *
 * Conveys: a curated reference shelf, not a random effects dump. Every entry
 * names the pattern, where it became famous, what it feels like and the
 * technique behind it, so a Keep/Cut pick turns into a build brief.
 */

export type HoverCategory = 'buttons' | 'cards' | 'type' | 'cursor'
export type StageTone = 'paper' | 'dark'

export type HoverEffect = {
  id: number
  category: HoverCategory
  title: string
  origin: string
  blurb: string
  technique: string
  tags: string[]
  tone: StageTone
}

export type HoverGroup = {
  key: HoverCategory
  range: string
  label: string
  title: string
  blurb: string
}

export const hoverGroups: HoverGroup[] = [
  {
    key: 'buttons',
    range: '1–5',
    label: 'A · Buttons & CTAs',
    title: 'Buttons that pull, fill and glow.',
    blurb:
      'The five moves that make a call to action feel expensive: magnetism, directional fill, a lit border, liquid goo and an elastic press.',
  },
  {
    key: 'cards',
    range: '6–11',
    label: 'B · Cards & surfaces',
    title: 'Surfaces that answer the pointer.',
    blurb:
      'Tilt, spotlight, border beams and cursor labels — the card language of Apple, Stripe, Vercel, Linear and the Awwwards grid.',
  },
  {
    key: 'type',
    range: '12–16',
    label: 'C · Type & links',
    title: 'Text that performs when touched.',
    blurb:
      'Scramble, split letters, drawn underlines, image-filled words and a ticker that speeds up — editorial motion without a video.',
  },
  {
    key: 'cursor',
    range: '17–20',
    label: 'D · Cursor & images',
    title: 'Cursor theatre and image reveals.',
    blurb:
      'Trailing cursors, clip-path lenses, liquid distortion and RGB tears: the effects that make a portfolio feel like an experience.',
  },
]

export const hoverEffects: HoverEffect[] = [
  {
    id: 1,
    category: 'buttons',
    title: 'Magnetic pull',
    origin: 'Awwwards agencies · Cuberto',
    blurb:
      'The button leans toward the cursor while it is nearby, then springs back when it leaves. The move that makes agency CTAs feel alive.',
    technique:
      'Pointer distance becomes a spring translate. Touch and reduced-motion users get the plain button.',
    tags: ['pointer', 'spring', 'desktop'],
    tone: 'paper',
  },
  {
    id: 2,
    category: 'buttons',
    title: 'Direction-aware fill',
    origin: 'Codrops · Stripe CTAs',
    blurb:
      'A hard fill enters from whichever edge the cursor crossed, swapping the label to light as it lands.',
    technique:
      'Nearest-edge math chooses the entry side; a parked overlay slides in with one transform transition.',
    tags: ['css', 'direction', 'cta'],
    tone: 'paper',
  },
  {
    id: 3,
    category: 'buttons',
    title: 'Cursor gradient border',
    origin: 'Stripe · Linear',
    blurb:
      'A thin gradient rim lights up around a dark card and follows the pointer, with a soft bloom behind it.',
    technique:
      'Pointer-driven CSS variables feed a radial gradient on a 2px frame; a blurred copy becomes the glow.',
    tags: ['css vars', 'gradient', 'glow'],
    tone: 'dark',
  },
  {
    id: 4,
    category: 'buttons',
    title: 'Gooey blob button',
    origin: 'Codrops gooey · Active Theory',
    blurb:
      'Two side blobs stretch and merge into the button body, as if the whole control were made of liquid.',
    technique:
      'An SVG blur + colour-matrix threshold fuses the shapes; scale transitions do the stretching.',
    tags: ['svg filter', 'liquid', 'playful'],
    tone: 'paper',
  },
  {
    id: 5,
    category: 'buttons',
    title: 'Elastic squish',
    origin: 'Locomotive · Family',
    blurb:
      'The control compresses under the press and overshoots back with a low-damping spring.',
    technique:
      'Framer Motion whileHover / whileTap with a soft spring; no keyframes and no layout shift.',
    tags: ['spring', 'press', 'micro'],
    tone: 'paper',
  },
  {
    id: 6,
    category: 'cards',
    title: '3D tilt + glare',
    origin: 'Apple TV · Stripe',
    blurb:
      'The card rotates in 3D around the pointer and a soft glare slides across the surface.',
    technique:
      'Pointer position drives rotateX / rotateY with perspective; a radial highlight tracks the same point.',
    tags: ['3d', 'pointer', 'glare'],
    tone: 'paper',
  },
  {
    id: 7,
    category: 'cards',
    title: 'Spotlight surface',
    origin: 'Vercel · Linear',
    blurb:
      'A dark panel keeps a pool of light under the cursor, revealing the surface only where you look.',
    technique:
      'A radial gradient sits on top of the panel and its centre is moved with CSS variables.',
    tags: ['dark', 'gradient', 'surface'],
    tone: 'dark',
  },
  {
    id: 8,
    category: 'cards',
    title: 'Conic border beam',
    origin: 'Magic UI · Aceternity',
    blurb:
      'A bright beam orbits the card edge on its own, turning a static frame into a slow signal.',
    technique:
      'An oversized conic gradient is clipped to a 2px frame and rotated by one CSS animation.',
    tags: ['loop', 'conic', 'glow'],
    tone: 'dark',
  },
  {
    id: 9,
    category: 'cards',
    title: 'Magnetic tile grid',
    origin: 'Awwwards grids · Resn',
    blurb:
      'A grid of tiles leans toward the pointer as one field, then settles back into formation.',
    technique:
      'One pointer listener measures every tile centre, applies a clamped offset and eases it back on leave.',
    tags: ['grid', 'pointer', 'field'],
    tone: 'paper',
  },
  {
    id: 10,
    category: 'cards',
    title: '3D flip card',
    origin: 'Classic 3D · editorial',
    blurb:
      'The card turns over to reveal a second face — still the cleanest way to hide a detail until curiosity arrives.',
    technique:
      'preserve-3d plus backface-hidden; rotateY on hover and keyboard focus.',
    tags: ['3d', 'flip', 'classic'],
    tone: 'paper',
  },
  {
    id: 11,
    category: 'cards',
    title: 'Cursor “View” bubble',
    origin: 'Awwwards project cards',
    blurb:
      'A circular label trails the cursor over an image while the photograph slowly zooms underneath.',
    technique:
      'Pointer-relative spring values move the label; image scale and label opacity run on enter / leave.',
    tags: ['cursor', 'image', 'label'],
    tone: 'paper',
  },
  {
    id: 12,
    category: 'type',
    title: 'Text scramble',
    origin: 'Codrops · Active Theory',
    blurb:
      'Glyphs flicker through random characters before locking into the real word, like a signal finding its channel.',
    technique:
      'A short interval swaps characters, then resolves left-to-right over roughly 700ms.',
    tags: ['text', 'decode', 'codrops'],
    tone: 'paper',
  },
  {
    id: 13,
    category: 'type',
    title: 'Split-letter stagger',
    origin: 'GSAP SplitText · Awwwards',
    blurb:
      'Each letter lifts and tilts on its own beat when the line is hovered, then drops back in order.',
    technique:
      'Per-letter variants with staggerChildren; the sentence stays readable through an aria-label.',
    tags: ['text', 'stagger', 'hover'],
    tone: 'paper',
  },
  {
    id: 14,
    category: 'type',
    title: 'Underline draw',
    origin: 'Editorial · classic',
    blurb:
      'A rule draws under the link from the left and the arrow steps forward. Quiet, fast and still the best link hover.',
    technique:
      'A scaleX pseudo-element plus an arrow transform; focus-visible mirrors hover.',
    tags: ['link', 'css', 'editorial'],
    tone: 'paper',
  },
  {
    id: 15,
    category: 'type',
    title: 'Image-filled type',
    origin: 'Awwwards typography',
    blurb:
      'A photograph pours into the letterforms when the word is hovered, turning a headline into a window.',
    technique:
      'background-clip: text with a transparent fill; the background scales gently on hover.',
    tags: ['image', 'type', 'clip'],
    tone: 'paper',
  },
  {
    id: 16,
    category: 'type',
    title: 'Marquee speed control',
    origin: 'Fashion · editorial sites',
    blurb:
      'The ticker idles slowly, accelerates while the pointer is over it, then eases back to its lazy drift.',
    technique:
      'A rAF offset with a lerped speed value; a duplicated track makes the wrap seamless.',
    tags: ['loop', 'ticker', 'pointer'],
    tone: 'paper',
  },
  {
    id: 17,
    category: 'cursor',
    title: 'Trailing cursor',
    origin: 'Cuberto · Locomotive',
    blurb:
      'A dot tracks the pointer exactly while a ring lags behind on a spring, growing over interactive targets.',
    technique:
      'Two motion values with different springs; hover targets scale the ring, leave fades both.',
    tags: ['cursor', 'spring', 'desktop'],
    tone: 'dark',
  },
  {
    id: 18,
    category: 'cursor',
    title: 'Clip-path reveal',
    origin: 'Awwwards image reveals',
    blurb:
      'A colour image opens through a circular lens under the cursor, with a muted print underneath.',
    technique:
      'CSS clip-path circle positioned by pointer variables; the base image stays grayscale.',
    tags: ['image', 'clip', 'pointer'],
    tone: 'paper',
  },
  {
    id: 19,
    category: 'cursor',
    title: 'Liquid distortion',
    origin: 'Codrops WebGL · Active Theory',
    blurb:
      'The photograph ripples and bends as if it were behind moving water, then settles when the pointer leaves.',
    technique:
      'An SVG turbulence + displacement map animates on hover; a still image remains underneath.',
    tags: ['svg filter', 'liquid', 'image'],
    tone: 'dark',
  },
  {
    id: 20,
    category: 'cursor',
    title: 'RGB glitch',
    origin: 'Cyberpunk sites · Active Theory',
    blurb:
      'The title tears into red and cyan slices for a split second on hover, then snaps back to clean type.',
    technique:
      'Layered text shadows and clip-path slices driven by a short stepped keyframe loop.',
    tags: ['glitch', 'text', 'cyberpunk'],
    tone: 'dark',
  },
]
