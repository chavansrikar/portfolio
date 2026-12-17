/* ------------------------------------------------------------------
   What every feature is meant to convey.

   This is the single source of truth for the built-in edit mode
   (`?edit`). Each entry names a feature, explains the impression it
   should leave, and is matched to markup through `data-annotate`.

   Keep the copy in the first person: these are notes to self about
   what the portfolio should communicate, not developer changelog text.
------------------------------------------------------------------- */

export type Annotation = {
  /** Short label shown in the edit panel. */
  title: string
  /** What this feature should make a visitor understand or feel. */
  conveys: string
}

export const annotations: Record<string, Annotation> = {
  boot: {
    title: 'Terminal boot screen',
    conveys:
      'I want the first second to feel like opening an engineer’s machine. The boot log sets the tone — profile, stack, modules — then gets out of the way. It is shown once per session and can be skipped.',
  },
  navbar: {
    title: 'Navigation bar',
    conveys:
      'This is the front door. The monogram and name establish identity immediately, the route chips show the site has depth without overwhelming a first-time visitor, and the scroll rail quietly says where you are.',
  },
  'theme-toggle': {
    title: 'Paper / Terminal switch',
    conveys:
      'Paper is the default portfolio; Terminal is the same content in an engineer’s native environment. Giving visitors the switch is a small signal that I care how the work is experienced, not only how it looks.',
  },
  'command-palette': {
    title: 'Command palette',
    conveys:
      'A keyboard-first shortcut for people who navigate like engineers. Cmd/Ctrl+K jumps to any section, project or contact route without hunting through the page.',
  },
  hero: {
    title: 'Hero — first impression',
    conveys:
      'The first screen is one crafted object, not a wall of copy: my passport profile card on cream grid paper. It introduces me as a person and an engineer immediately, with nothing to read before the face.',
  },
  'hero-grid': {
    title: 'Ambient glyph field',
    conveys:
      'The page is alive but not noisy. Faint monochrome glyphs drift in the background and brighten around the cursor, adding technical texture at the edges without competing with the passport card.',
  },
  'profile-card': {
    title: 'Passport profile card',
    conveys:
      'A real face and a live identity readout. The portrait stays a colour photo; moving the cursor over it opens a small monochrome ASCII spotlight under the pointer only, with the status line, name and role grounded beneath.',
  },
  'keyword-strip': {
    title: 'Keyword strip',
    conveys:
      'A fast, scannable band of the domains I work across, for visitors who skim before they read.',
  },
  impact: {
    title: 'Impact strip',
    conveys:
      'Proof before claims. Four verified results — NASA first place, VBYLD, Budget Quest and GitHub stars — so the visitor does not have to take my word for it.',
  },
  philosophy: {
    title: 'Engineering philosophy',
    conveys:
      'What I believe about engineering and where AI belongs in the loop. The boundary is explicit: agents accelerate implementation, while understanding, validation and decisions stay human.',
  },
  'mission-log': {
    title: 'NASA Space Apps mission log',
    conveys:
      'The NASA Space Apps win, told as a mission report that opens with the official NASA meatball logo. It proves I can take a real problem, work with public data and ship something that wins — not just something that demos well.',
  },
  'nasa-globe': {
    title: 'ATLAS Earth globe',
    conveys:
      'The globe we actually built for ATLAS Earth, running live in the portfolio: a hand-written WebGL Blue Marble sphere pinned to Warangal, turning opposite the pointer when dragged and steerable with the arrow keys, with no 3D library. It turns “we used NASA data” into something a visitor can see and move.',
  },
  piano: {
    title: 'PianoLab case study',
    conveys:
      'PianoLab is the craft project: browser audio, music theory and interaction design. It shows range beyond dashboards and CRUD, and that I can make a technical topic feel playful.',
  },
  'piano-keys': {
    title: 'Piano keyboard motif',
    conveys:
      'A quiet, dependency-free visual that makes PianoLab tangible without loading an audio engine on the home page.',
  },
  builds: {
    title: 'Latest builds',
    conveys:
      'Recent shipped work, not just experiments. Each card names the product, its status and the live or repo destination, so the newest output is visible before the deeper archive.',
  },
  skills: {
    title: 'Toolkit',
    conveys:
      'The toolkit, grouped by discipline. Hovering a tile scrambles its glyphs; opening it gives honest notes on where I have actually used the tool, not a list of logos.',
  },
  exploration: {
    title: 'Exploration tiers',
    conveys:
      'An honest map of what I have implemented, what I am learning and what I am exploring next. No inflated “expert” labels — the tiers make the difference legible.',
  },
  work: {
    title: 'Selected work',
    conveys:
      'The deep portfolio behind the recent-builds list: the problem, the stack and the outcome for each project, with filters for the kind of work a visitor cares about.',
  },
  journey: {
    title: 'Journey timeline',
    conveys:
      'Education, work, certifications and achievements in one chronological line, with filters so a visitor can follow a single thread instead of reading everything.',
  },
  posts: {
    title: 'Writing feed',
    conveys:
      'Notes from the build. LinkedIn field notes on the AI/ML track, the hackathon circuit and shipping things that matter, each with its own ASCII illustration.',
  },
  github: {
    title: 'Live GitHub feed',
    conveys:
      'A live view of public repositories with a cached snapshot fallback. It shows the work is ongoing rather than a portfolio frozen at launch.',
  },
  contact: {
    title: 'Contact',
    conveys:
      'The close. A direct email, social links and a short form for people who want to build something together. It should feel like an invitation, not a gate.',
  },
  'contact-form': {
    title: 'Contact form',
    conveys:
      'A low-friction way to start a conversation without leaving the page. Validation is visible and human, and the copy-email control is there for people who prefer their own mail client.',
  },
  footer: {
    title: 'Footer',
    conveys:
      'The quiet exit: navigation, socials, availability status and a back-to-top control. It should feel finished, not abrupt.',
  },
  divider: {
    title: 'Section divider',
    conveys:
      'A boundary that keeps a long page readable and tells the visitor where they are in the sequence without adding visual noise.',
  },
}

/** Look up an annotation, including generated ids such as `divider-01`. */
export function annotationFor(id: string): Annotation | undefined {
  return annotations[id] ?? (id.startsWith('divider-') ? annotations.divider : undefined)
}
