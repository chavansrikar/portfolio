/* ------------------------------------------------------------------
   All editable content for the portfolio lives here.
   Plain-language copy is written for every visitor — not only developers.
------------------------------------------------------------------- */

export const profile = {
  name: 'Chavan Srikar',
  role: 'Software developer & AI engineer',
  location: 'Bhongir, Telangana, India',
  email: 'chavansrikar@gmail.com',
  availability: 'Open to new projects',
  photo: '/portrait-alt.webp',
  photoAlt: 'Chavan Srikar standing with a bicycle and holding the Indian flag.',
  headline: {
    lead: 'I turn real problems into',
    accent: 'working software.',
  },
  intro:
    "I'm Chavan Srikar, a software developer and AI engineer from Bhongir, Telangana. I build websites, AI tools and apps that are simple to use — including a NASA climate-data tool that won first place at NASA Space Apps 2026.",
  links: {
    github: 'https://github.com/chavansrikar',
    linkedin: 'https://www.linkedin.com/in/chavansrikar/',
    instagram: 'https://www.instagram.com/srikar_24_9/',
    huggingface: 'https://huggingface.co/srikarrr',
    studio: 'https://aimldashers.design',
    tools: 'https://github.com/chavansrikar/Tools-For-Hackathon',
    email: 'mailto:chavansrikar@gmail.com',
  },
} as const

export const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'recognition', label: 'Recognition' },
  { id: 'contact', label: 'Contact' },
] as const

export const socials = [
  { name: 'GitHub', handle: '@chavansrikar', href: profile.links.github },
  { name: 'LinkedIn', handle: 'in/chavansrikar', href: profile.links.linkedin },
  { name: 'Instagram', handle: '@srikar_24_9', href: profile.links.instagram },
  { name: 'Hugging Face', handle: 'srikarrr', href: profile.links.huggingface },
] as const

/** Key numbers shown in a dark strip right under the hero. */
export const stats = [
  {
    value: '1st',
    label: 'Place at NASA Space Apps 2026',
    detail: 'Warangal local event',
  },
  {
    value: '6',
    label: 'Live products & websites',
    detail: 'Built and shipped',
  },
  {
    value: '21',
    label: 'Public projects on GitHub',
    detail: 'Open source & experiments',
  },
  {
    value: '35+',
    label: 'Tools shared for builders',
    detail: 'Hackathon starter list',
  },
] as const

export type ServiceIcon = 'browser' | 'spark' | 'chart'

export const services: {
  id: string
  title: string
  text: string
  tags: string[]
  icon: ServiceIcon
}[] = [
  {
    id: '01',
    title: 'Websites & web apps',
    text: 'Fast, clean websites that feel natural on a phone. From a clinic site that is easy to update to an online shop that speaks English and Telugu.',
    tags: ['Clinic websites', 'Online shops', 'Web apps'],
    icon: 'browser',
  },
  {
    id: '02',
    title: 'AI tools that do a real job',
    text: 'Tools that look at images, find patterns in data or answer questions in plain language — built around a useful task, not just a clever demo.',
    tags: ['Image analysis', 'Smart assistants', 'Data checks'],
    icon: 'spark',
  },
  {
    id: '03',
    title: 'Data made easy to understand',
    text: 'Large, messy data turned into clear charts, maps and simple answers that a student, a doctor or a business owner can act on.',
    tags: ['Dashboards', 'Maps', 'Plain-language reports'],
    icon: 'chart',
  },
]

export type ProjectVisualKind = 'atlas' | 'foil' | 'sheaf' | 'clinic' | 'shoplaunch'

export type Project = {
  slug: string
  title: string
  category: string
  year: string
  kicker: string
  lead: string
  body: string
  result: string
  tags: string[]
  live: string
  liveLabel: string
  repo?: string
  visual: ProjectVisualKind
  visualLabel: string
}

/** Five flagship projects, written so anyone can understand the value. */
export const projects: Project[] = [
  {
    slug: 'atlas-earth',
    title: 'ATLAS Earth',
    category: 'Climate data · Web app',
    year: '2026',
    kicker: 'NASA climate data, explained simply',
    lead: 'Thirty years of NASA climate data, explained in plain language.',
    body: 'Pick a place and a climate measure. ATLAS Earth shows what has changed over three decades, how much it has changed and whether the trend is real — then lets you explore the same data on a 3D NASA globe.',
    result: 'First place · NASA Space Apps Challenge 2026, Warangal',
    tags: ['TypeScript', 'React', 'Three.js', 'NASA POWER'],
    live: 'https://atlas-ace-azael.vercel.app/',
    liveLabel: 'Open ATLAS Earth',
    repo: 'https://github.com/chavansrikar/Be-An-Earth-System-Trend-Detective-Team-Ace-Azael',
    visual: 'atlas',
    visualLabel:
      'Illustration of the ATLAS Earth app: a NASA Blue Marble globe beside the questions — what changed, where, and is it real?',
  },
  {
    slug: 'foilsim-rs',
    title: 'FoilSim-RS',
    category: 'Aerodynamics · Rust + WebAssembly',
    year: '2026',
    kicker: 'A wind tunnel for wings, right in the browser',
    lead: 'A wind-tunnel simulator for aeroplane wings — written in Rust and running in the browser.',
    body: 'Change the wing shape, angle or airspeed and watch lift, drag and airflow update instantly. One fast Rust solver powers both the animated web app and a native command-line tool, with Earth, Mars and water atmosphere models.',
    result: 'Rust → WebAssembly · Native CLI · Panel-method solver',
    tags: ['Rust', 'WebAssembly', 'Aerodynamics', 'Canvas'],
    live: 'https://chavansrikar.github.io/foilsim-rs/',
    liveLabel: 'Open FoilSim-RS',
    repo: 'https://github.com/chavansrikar/foilsim-rs',
    visual: 'foil',
    visualLabel:
      'Illustration of FoilSim-RS: a wing cross-section with airflow lines, lift readout and angle of attack.',
  },
  {
    slug: 'sheaf',
    title: 'sheaf — PDF Nest',
    category: 'Everyday tools · Product',
    year: '2026',
    kicker: 'Everyday PDF tools that respect your privacy',
    lead: 'Twenty-one PDF tools that never upload your files.',
    body: 'Merge, split, sign, compress or convert documents right inside the browser. No account, no uploads, no watermarks — and every tool is free to use.',
    result: '21 tools · 0 uploads · Free to use',
    tags: ['Next.js', 'TypeScript', 'pdf-lib', 'pdf.js'],
    live: 'https://sheaf.aimldashers.design/',
    liveLabel: 'Open sheaf',
    visual: 'sheaf',
    visualLabel:
      'Illustration of stacked PDF pages with the words 21 free PDF tools and a no uploads badge.',
  },
  {
    slug: 'dr-shalini',
    title: "Dr. Shalini's Homoeopathy",
    category: 'Client website · Healthcare',
    year: '2026',
    kicker: 'A clinic website the doctor can update herself',
    lead: 'A calm, modern website for a live homoeopathy clinic — with an editor that needs no code.',
    body: 'Rebuilt the clinic’s online home from the ground up. The doctor can now write articles, update pages and change text on her own through a simple content studio, without waiting for a developer.',
    result: 'Live at drshalinis.com · Content updated without code',
    tags: ['Next.js', 'Sanity CMS', 'Tailwind CSS', 'Vercel'],
    live: 'https://www.drshalinis.com',
    liveLabel: 'Visit the clinic site',
    repo: 'https://github.com/chavansrikar/Dr_shalini',
    visual: 'clinic',
    visualLabel:
      'A stylised preview of the Dr. Shalini’s Homoeopathy website in a calm cream and sage palette.',
  },
  {
    slug: 'shoplaunch',
    title: 'ShopLaunch',
    category: 'Small business · Platform',
    year: '2026',
    kicker: 'Online shops for local businesses',
    lead: 'A shop website in English and Telugu, ready in 48 hours.',
    body: 'A local shop owner shares products in a simple list. ShopLaunch turns that into a complete website with a catalogue, an order inbox and an easy editor — hosted on the shop’s own address.',
    result: 'Live in 48 hours · English + తెలుగు · Built for local shops',
    tags: ['Next.js', 'PostgreSQL', 'Multi-tenant', 'Vercel'],
    live: 'https://shoplaunch-in.vercel.app',
    liveLabel: 'Open ShopLaunch',
    visual: 'shoplaunch',
    visualLabel:
      'Illustration of a bilingual online storefront shown in English and Telugu with product cards.',
  },
]

export type MoreProject = {
  name: string
  meta: string
  plain: string
  href: string
}

/** Compact list of other projects worth knowing about. */
export const moreProjects: MoreProject[] = [
  {
    name: 'NGPME',
    meta: 'Health · AI · 2025',
    plain:
      'Turns a phone video of someone walking into a clear movement report for doctors and prosthetic users.',
    href: 'https://github.com/chavansrikar/NGPME_major_project',
  },
  {
    name: 'Bharat Health Detective Care',
    meta: 'Public health · Data · 2026',
    plain:
      'One workspace for district health teams to see facilities, staff, screening and patient referrals in one place.',
    href: 'https://github.com/chavansrikar/Bharat-Health-Detective-Care',
  },
  {
    name: 'DocNudge',
    meta: 'SaaS · Beta · 2026',
    plain:
      'Helps bookkeepers collect documents from clients with one private link and automatic reminders.',
    href: 'https://docnudge-beta.vercel.app',
  },
  {
    name: 'PianoLab',
    meta: 'Music · Experiment · 2026',
    plain:
      'A playable piano in the browser with six instruments and a recorder — built without any audio files.',
    href: 'https://github.com/chavansrikar/pianolab',
  },
  {
    name: 'Crowd Safety Monitor',
    meta: 'Safety · Computer vision · 2025',
    plain:
      'Uses a camera feed to estimate crowd density and warn staff before a crowd becomes unsafe.',
    href: 'https://github.com/chavansrikar/crowd-density-prevention',
  },
  {
    name: 'Omnix Voice Assistant',
    meta: 'Voice · Team project · 2025',
    plain:
      'A browser assistant that listens to spoken commands and answers out loud. I led a team of six.',
    href: 'https://github.com/chavansrikar/project-on-voice-assistant',
  },
]

export const facts = [
  { label: 'Based in', value: 'Bhongir, Telangana' },
  { label: 'Studying', value: 'B.Tech CSE, ACE Engineering College' },
  { label: 'Diploma', value: 'AI & ML, Samskruti College' },
  { label: 'Studio', value: 'AIML Dashers' },
] as const

export const principles = [
  {
    number: '01',
    title: 'Start with the real problem',
    text: 'I ask who it is for and what “working” actually means before writing any code.',
  },
  {
    number: '02',
    title: 'Keep it simple to use',
    text: 'A tool should make sense the first time someone opens it. I design for phones first and remove anything that does not help.',
  },
  {
    number: '03',
    title: 'Use AI with care',
    text: 'AI coding tools help me build and test faster. I review, question and test everything before it reaches a real person.',
  },
] as const

export const toolbox = [
  {
    label: 'Code',
    items: ['Rust', 'Python', 'TypeScript', 'JavaScript', 'Java', 'SQL', 'C / C++'],
  },
  {
    label: 'Web & apps',
    items: ['React', 'Next.js', 'Node.js', 'WebAssembly', 'Tailwind CSS', 'Gradio', 'Streamlit'],
  },
  {
    label: 'AI & data',
    items: [
      'TensorFlow',
      'scikit-learn',
      'OpenCV',
      'MediaPipe',
      'Pandas',
      'SQLite',
      'PostgreSQL',
    ],
  },
  {
    label: 'Ship & run',
    items: ['GitHub', 'Docker', 'Vercel', 'Linux', 'Hugging Face'],
  },
] as const

export const award = {
  event: 'NASA Space Apps Challenge 2026',
  place: 'Warangal local event',
  date: '14–15 November 2026',
  team: 'Team Ace Azael',
  project: 'ATLAS Earth',
  title: 'First place at NASA Space Apps 2026.',
  body: 'Our team, Ace Azael, spent the weekend turning open NASA climate data into something anyone can understand. The result was ATLAS Earth — a tool that helps people see what is changing in their part of the planet — and first place at the Warangal local event.',
  certificate: '/nasa-space-apps-2026-first-place-1600.webp',
  certificateSmall: '/nasa-space-apps-2026-first-place-800.webp',
  certificateAlt:
    'NASA Space Apps Warangal 2026 first-place certificate awarded to Team Ace Azael for ATLAS Earth.',
  live: 'https://atlas-ace-azael.vercel.app/',
  repo: 'https://github.com/chavansrikar/Be-An-Earth-System-Trend-Detective-Team-Ace-Azael',
} as const

export const journey = [
  {
    period: '2026',
    title: 'First place, NASA Space Apps Challenge',
    detail: 'Warangal local event · With Team Ace Azael for ATLAS Earth.',
  },
  {
    period: '2026',
    title: 'B.Tech in Computer Science (lateral entry)',
    detail:
      'ACE Engineering College, Hyderabad · Entered through TG ECET with rank 1965.',
  },
  {
    period: '2026',
    title: 'Live products and client work',
    detail:
      'Built and launched sheaf, ShopLaunch, DocNudge and the AIML Dashers studio.',
  },
  {
    period: '2026',
    title: 'Viksit Bharat Young Leaders Dialogue',
    detail:
      'Represented Yadadri Bhuvanagiri at the state level and reached the final interview round (8 of 13 in the theme).',
  },
  {
    period: '2023–26',
    title: 'Diploma in AI & Machine Learning',
    detail:
      'Samskruti College, Ghatkesar · Final project: NGPME, movement analysis from a phone video.',
  },
  {
    period: '2025',
    title: 'Omnix Voice Assistant',
    detail:
      'Led a team of six to build a browser voice assistant for the diploma project expo.',
  },
] as const

export const alsoNoted =
  'Infosys Springboard (AI & Deep Learning) · Infosys Foundation SkillUp · My Bharat Budget Quest 2026 (83%)'
