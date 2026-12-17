/* ------------------------------------------------------------------
   All editable content for the portfolio lives here.
   Plain-language copy is written for every visitor — not only developers.
------------------------------------------------------------------- */

export const profile = {
  name: 'Chavan Srikar',
  email: 'chavansrikar@gmail.com',
  availability: 'Open to new projects',
  photo: '/portrait-alt.webp',
  photoAlt: 'Chavan Srikar standing with a bicycle and holding the Indian flag.',
  headline: {
    lead: 'I turn real problems into',
    accent: 'working software.',
  },
  intro:
    'Software developer and AI engineer from Bhongir, Telangana. I build websites, AI tools and apps that are simple to use — including ATLAS Earth, first place at NASA Space Apps 2026.',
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
  { value: '1st', label: 'Place at NASA Space Apps 2026' },
  { value: '6', label: 'Live products & websites' },
  { value: '21', label: 'Public projects on GitHub' },
  { value: '35+', label: 'Tools shared for builders' },
] as const

export type ServiceIcon = 'browser' | 'spark' | 'chart'

export const services: {
  id: string
  title: string
  text: string
  icon: ServiceIcon
}[] = [
  {
    id: '01',
    title: 'Websites & web apps',
    text: 'Fast, mobile-first websites and web apps — from clinic sites to bilingual online shops.',
    icon: 'browser',
  },
  {
    id: '02',
    title: 'AI tools that do a real job',
    text: 'Practical AI tools that analyse images, find patterns and answer questions — built for a useful task, not just a demo.',
    icon: 'spark',
  },
  {
    id: '03',
    title: 'Data made easy to understand',
    text: 'Large, messy data turned into clear charts, maps and plain-language answers.',
    icon: 'chart',
  },
]

export type ProjectVisualKind = 'atlas' | 'foil' | 'sheaf' | 'clinic' | 'shoplaunch'

export type Project = {
  slug: string
  title: string
  category: string
  lead: string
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
    lead: 'Thirty years of NASA climate data, explained in plain language.',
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
    lead: 'Change the wing shape or angle of attack and watch lift, drag and airflow update live in your browser.',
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
    lead: 'Twenty-one PDF tools that never upload your files.',
    result: 'Free · No account · No watermarks',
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
    lead: 'A calm, modern website for a live homoeopathy clinic.',
    result: 'The doctor updates articles and pages herself — no code needed.',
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
    lead: 'A shop website in English and Telugu, ready in 48 hours.',
    result: 'Catalogue · Order inbox · Easy editor',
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
      'One workspace for district health teams to see facilities, staff, screening and patient referrals.',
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
    text: 'I ask who it is for and what working means before writing code.',
  },
  {
    number: '02',
    title: 'Keep it simple to use',
    text: 'If it isn’t clear on a phone the first time, it isn’t finished.',
  },
  {
    number: '03',
    title: 'Use AI with care',
    text: 'AI tools speed me up; I review and test everything before it ships.',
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
  event: 'NASA Space Apps Challenge 2026 · Warangal',
  date: '14–15 November 2026',
  team: 'Team Ace Azael',
  project: 'ATLAS Earth',
  title: 'First place at NASA Space Apps 2026.',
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
    title: 'B.Tech in Computer Science',
    detail: 'ACE Engineering College, Hyderabad',
  },
  {
    period: '2026',
    title: 'Viksit Bharat Young Leaders Dialogue',
    detail: 'Represented Yadadri Bhuvanagiri at the state level.',
  },
  {
    period: '2023–26',
    title: 'Diploma in AI & Machine Learning',
    detail: 'Samskruti College, Ghatkesar',
  },
] as const
