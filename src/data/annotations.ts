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
      'The first five seconds. I am an AI-native software engineer: I frame real problems, build with agents and validate like an engineer. The passport portrait makes it a person rather than a résumé, and the pixel-perfect ASCII name beneath it signals craft and play.',
  },
  'hero-grid': {
    title: 'Ambient glyph field',
    conveys:
      'The page is alive but not noisy. Faint glyphs drift and brighten around the cursor, adding a technical texture without competing with the headline or the portrait.',
  },
  'profile-card': {
    title: 'Passport profile card',
    conveys:
      'A real face first. The passport portrait stays natural; on hover its pixels lift into a swirling galaxy of colorful stardust around the cursor, with a supernova kick on click. Moving to an edge or corner shuffles the photo aside and slides in a LinkedIn drawer, so the card can make a professional connection without a wall of social chips.',
  },
  'hero-name': {
    title: 'Pixel wordmark',
    conveys:
      'My name sits directly under the portrait as true square-pixel block letters — crisp at every size, clickable for a quick wave — so identity feels personal before the headline speaks.',
  },
  'hero-rustrush': {
    title: 'Core project bridge',
    conveys:
      'On phones, the space under the lifted portrait carries the newest core project: RustRush, real Rust compiled to WebAssembly with live demos, so the first screen ends on something I actually shipped.',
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
  about: {
    title: 'About — who I am and how I build',
    conveys:
      'The human context. The bio explains the path from an AI/ML diploma into B.Tech CSE, the arc card shows the route, and the four-step build loop shows that “AI-native” still means human judgment.',
  },
  'about-photo': {
    title: 'Flag photo',
    conveys:
      'The outdoor flag photo makes the profile human and local — this is a person from Bhongir, not an anonymous portfolio. Hovering dissolves it into ANSI characters, tying the photo back to the site’s visual language.',
  },
  vbyld: {
    title: 'VBYLD recognition card',
    conveys:
      'State-level recognition told honestly: the certificate is the default view, and the venue photo reveals on hover or tap. It shows the achievement without turning the page into a trophy wall.',
  },
  philosophy: {
    title: 'Engineering philosophy',
    conveys:
      'What I believe about engineering and where AI belongs in the loop. The boundary is explicit: agents accelerate implementation, while understanding, validation and decisions stay human.',
  },
  'mission-log': {
    title: 'NASA Space Apps mission log',
    conveys:
      'The NASA Space Apps win, told as a mission report. It proves I can take a real problem, work with public data and ship something that wins — not just something that demos well.',
  },
  'nasa-globe': {
    title: 'ATLAS Earth globe',
    conveys:
      'The ATLAS Earth globe, rendered live in the browser. It turns “we used NASA data” into something a visitor can see and move around.',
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
      'Recent shipped work, not just experiments. Each card names the product, its status and the live or repo destination, so the newest output is visible before the deeper archive. A quiet ticker of build names drifts above the grid and speeds up under the pointer, and card titles lift letter by letter on hover or focus.',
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
      'The deep portfolio behind the recent-builds list: the problem, the stack and the outcome for each project, with filters for the kind of work a visitor cares about. Each card title lifts letter by letter on hover or focus, matching the builds grid.',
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
      'The close. A direct email, social links and a short form for people who want to build something together. It should feel like an invitation, not a gate — the accent phrase “Let’s build it.” tears into RGB slices when the heading is hovered or a header control is focused.',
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
