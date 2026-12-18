/**
 * site.ts — all editable portfolio content.
 *
 * Conveys: the single source of truth for who I am, what I have built and
 * what I am exploring. Components render this data, so update copy here to
 * change the real site rather than editing markup.
 */

/* ------------------------------------------------------------------
   Central content source.
   Sourced from github.com/chavansrikar and linkedin.com/in/chavansrikar
------------------------------------------------------------------ */

export const profile = {
  name: 'Chavan Srikar',
  firstName: 'Chavan',
  lastName: 'Srikar',
  handle: 'chavansrikar',
  role: 'AI-Native Software Engineer',
  tagline: 'Building intelligent software, exploring hardware, turning ideas into working systems.',
  location: 'Bhongir, Telangana, India',
  company: 'AIML Dashers',
  email: 'chavansrikar@gmail.com',
  bio: `B.Tech Computer Science & Engineering student building at the intersection of
    software, AI and hardware. I frame the problem first, research what already exists,
    architect a solution, build it and debug it — using AI agents to move faster without
    treating generated code as the finished engineering. My work spans computer vision,
    LLM tooling, full-stack systems and browser-based audio software. First place at
    NASA Space Apps 2026 (Warangal) with ATLAS Earth.`,
  summary: `Get a working system in front of the problem early, then do the engineering:
    understand the fundamentals, validate against real data and edge cases, and make it
    something another person can actually use.`,
  mission: `AI & ML diploma, then lateral entry into B.Tech CSE at ACE Engineering College
    (TG ECET rank 1965) — I wanted to understand the hardware and infrastructure beneath
    the models, not just the code on top. Build things that hold up, and put them to work
    for Bharat and Viksit Bharat 2047.`,
  links: {
    github: 'https://github.com/chavansrikar',
    linkedin: 'https://www.linkedin.com/in/chavansrikar/',
    instagram: 'https://www.instagram.com/srikar_24_9/',
    huggingface: 'https://huggingface.co/srikarrr',
    email: 'mailto:chavansrikar@gmail.com',
  },
} as const

/** NASA Space Apps 2026 — first place at the Warangal local event. */
export const nasaAward = {
  event: 'NASA Space Apps Challenge 2026',
  eventLong: 'NASA Space Apps Challenge 2026 — Warangal Local Event',
  date: '14–15 November 2026',
  place: 'Warangal, Telangana',
  team: 'Ace Azael',
  project: 'ATLAS Earth — Be An Earth System Trend Detective',
  summary:
    'Won first place at the NASA Space Apps Challenge 2026 Warangal local event with ATLAS Earth, a trend detective that turns 30 years of NASA climate data into plain-language answers.',
  certificate: '/nasa-space-apps-2026-first-place-1600.webp',
  certificateSmall: '/nasa-space-apps-2026-first-place-800.webp',
  live: 'https://atlas-ace-azael.vercel.app/',
  repo: 'https://github.com/chavansrikar/Be-An-Earth-System-Trend-Detective-Team-Ace-Azael',
  sources: ['NASA POWER', 'NASA GIBS', 'NASA EONET', 'USGS Water', 'ECCC GeoMet'],
} as const

export const roles = [
  'AI-native engineer',
  'Systems & full-stack builder',
  'Agentic workflow explorer',
  'Computer-vision practitioner',
  'Hardware-curious CSE student',
  'Open-source practitioner',
] as const

/** The principles that govern how I work — AI accelerates, judgment decides. */
export const engineeringPhilosophy = [
  {
    id: '01',
    title: 'Build to understand',
    body: 'I learn a technology by making something with it. A working system exposes the assumptions that documentation and tutorials hide.',
  },
  {
    id: '02',
    title: 'Experiment before assuming',
    body: 'Try the smallest honest test first. Data, a quick prototype or a failing case beats an opinion about what should work.',
  },
  {
    id: '03',
    title: 'Fundamentals over generated code',
    body: 'I read and debug what agents produce. Understanding the data path, the state model and the failure modes is the job — not accepting the first output.',
  },
  {
    id: '04',
    title: 'AI agents accelerate the loop',
    body: 'I use coding agents for scaffolding, exploration, refactors and tedious checks. They compress implementation time; I still own architecture, validation and decisions.',
  },
  {
    id: '05',
    title: 'Real systems, real constraints',
    body: 'Latency, missing data, edge cases, deployment and the person on the other side of the interface are part of the problem — not an afterthought.',
  },
  {
    id: '06',
    title: 'Software, AI and hardware together',
    body: 'I am deliberately studying the layer beneath the model — computer architecture, embedded systems and physical computing — so software decisions respect the machine they run on.',
  },
] as const

/** Where AI agents actually fit in my engineering workflow. */
export const aiWorkflow = [
  {
    id: '01',
    title: 'Frame & research',
    human: 'Define the problem, users, constraints and what "done" means.',
    ai: 'Summarise existing approaches and APIs; surface options to evaluate.',
  },
  {
    id: '02',
    title: 'Architect',
    human: 'Choose boundaries, data flow, state model and failure handling.',
    ai: 'Draft alternatives and describe trade-offs I then verify.',
  },
  {
    id: '03',
    title: 'Implement',
    human: 'Review, understand and correct every line that ships.',
    ai: 'Generate scaffolding, boilerplate, tests and repetitive refactors.',
  },
  {
    id: '04',
    title: 'Debug & validate',
    human: 'Reproduce, reason about root cause, decide what is correct.',
    ai: 'Explain errors, suggest hypotheses and widen the test net.',
  },
  {
    id: '05',
    title: 'Ship & iterate',
    human: 'Own the deployment, watch real behaviour, close the loop.',
    ai: 'Automate checks, docs and release chores under review.',
  },
] as const

/** Technologies split by honest relationship: shipped, studying, curious about. */
export const technicalInterests = {
  implemented: [
    { name: 'AI-assisted development', detail: 'Coding agents for scaffolding, debugging and iteration across most of these builds.' },
    { name: 'LLM tool orchestration', detail: 'Model/API pipelines wrapped in usable Gradio, Streamlit and web interfaces.' },
    { name: 'Computer vision', detail: 'MediaPipe pose, YOLOv8 detection and OpenCV frame pipelines on real footage.' },
    { name: 'Full-stack TypeScript', detail: 'React, Next.js, Node and REST APIs from database to deployed UI.' },
    { name: 'Web Audio & synthesis', detail: 'PianoLab: oscillators, envelopes, scheduling and a look-ahead metronome in the browser.' },
    { name: 'Data & service layers', detail: 'SQLite/Postgres, SQLAlchemy, Pydantic and validation at the boundary.' },
    { name: 'Deployment automation', detail: 'Vercel, Hugging Face Spaces, Render and GitHub Actions.' },
  ],
  learning: [
    { name: 'Multi-agent systems', detail: 'Coordinating specialised agents with clear roles and human checkpoints.' },
    { name: 'Local LLM experimentation', detail: 'Running and evaluating open models locally; understanding inference trade-offs.' },
    { name: 'Embedded systems & IoT', detail: 'Building the fundamentals to connect software to physical devices.' },
    { name: 'Distributed architecture', detail: 'Queues, services and consistency beyond a single process.' },
    { name: 'Hardware architecture', detail: 'Computer organisation and the infrastructure beneath the model layer.' },
  ],
  exploring: [
    { name: 'Agentic developer infrastructure', detail: 'Tooling where agents and humans share a reliable engineering workflow.' },
    { name: 'Hardware–software integration', detail: 'Physical computing, sensors and real-time input as a systems problem.' },
    { name: 'Edge & on-device AI', detail: 'Smaller models running close to the data and the user.' },
    { name: 'Emerging computing', detail: 'New runtimes, interfaces and interaction models worth hands-on experiments.' },
  ],
} as const

export const stats = [
  { value: 32, suffix: '', label: 'Public Repos', sub: 'on GitHub' },
  { value: 35, suffix: '', label: 'Stars Earned', sub: 'across repos' },
  { value: 18, suffix: '', label: 'Followers', sub: 'GitHub' },
  { value: 35, suffix: '+', label: 'Hackathon Tools', sub: 'curated & shipped' },
] as const

export const focusAreas = [
  {
    title: 'AI-Native Engineering',
    icon: 'sparkles',
    desc: 'AI agents inside the engineering loop — with human architecture, review and validation.',
  },
  {
    title: 'Computer Vision',
    icon: 'camera',
    desc: 'Pose estimation, object detection and video analysis that run end-to-end on real footage.',
  },
  {
    title: 'Systems & Full-Stack',
    icon: 'layers',
    desc: 'From local SQLite databases to deployed web apps someone else can actually use.',
  },
  {
    title: 'Hardware & Embedded',
    icon: 'brain',
    desc: 'Computer architecture, embedded fundamentals and the physical layer beneath the model.',
  },
] as const

export type Skill = {
  name: string
  level: number
  category: 'AI / ML' | 'Computer Vision' | 'Languages' | 'Frontend' | 'Backend & Data' | 'DevOps'
}
export const skillCategories = [
  'AI / ML',
  'Computer Vision',
  'Languages',
  'Frontend',
  'Backend & Data',
  'DevOps',
] as const

export const skills: Skill[] = [
  // AI / ML
  { name: 'Python', level: 92, category: 'AI / ML' },
  { name: 'TensorFlow / Keras', level: 88, category: 'AI / ML' },
  { name: 'PyTorch', level: 78, category: 'AI / ML' },
  { name: 'scikit-learn', level: 85, category: 'AI / ML' },
  { name: 'LSTM / Time-Series', level: 82, category: 'AI / ML' },
  { name: 'Isolation Forest', level: 84, category: 'AI / ML' },
  { name: 'Pandas / NumPy', level: 90, category: 'AI / ML' },
  { name: 'LLM Tool Orchestration', level: 80, category: 'AI / ML' },
  // CV
  { name: 'OpenCV', level: 87, category: 'Computer Vision' },
  { name: 'MediaPipe Pose', level: 89, category: 'Computer Vision' },
  { name: 'YOLOv8', level: 84, category: 'Computer Vision' },
  { name: 'Image Processing', level: 83, category: 'Computer Vision' },
  { name: 'ffmpeg / Video IO', level: 76, category: 'Computer Vision' },
  // Languages
  { name: 'JavaScript', level: 82, category: 'Languages' },
  { name: 'Java', level: 80, category: 'Languages' },
  { name: 'TypeScript', level: 76, category: 'Languages' },
  { name: 'SQL', level: 79, category: 'Languages' },
  { name: 'C / C++', level: 68, category: 'Languages' },
  // Frontend
  { name: 'React / Next.js', level: 80, category: 'Frontend' },
  { name: 'Tailwind CSS', level: 84, category: 'Frontend' },
  { name: 'Gradio', level: 92, category: 'Frontend' },
  { name: 'Streamlit', level: 88, category: 'Frontend' },
  { name: 'HTML / CSS', level: 85, category: 'Frontend' },
  { name: 'Framer Motion', level: 72, category: 'Frontend' },
  // Backend & Data
  { name: 'Node.js / Express', level: 83, category: 'Backend & Data' },
  { name: 'SQLite', level: 88, category: 'Backend & Data' },
  { name: 'SQLAlchemy', level: 78, category: 'Backend & Data' },
  { name: 'Pydantic', level: 80, category: 'Backend & Data' },
  { name: 'Plotly / Matplotlib', level: 86, category: 'Backend & Data' },
  { name: 'REST APIs', level: 82, category: 'Backend & Data' },
  // DevOps
  { name: 'Git / GitHub', level: 90, category: 'DevOps' },
  { name: 'Docker', level: 70, category: 'DevOps' },
  { name: 'Hugging Face Spaces', level: 85, category: 'DevOps' },
  { name: 'Vercel / Render', level: 75, category: 'DevOps' },
  { name: 'Linux / Bash', level: 72, category: 'DevOps' },
]

/** Short, factual notes shown when a skill tile is opened. */
export const skillDetails: Record<string, string> = {
  Python: 'My default for data work — preprocessing, training, service layers and Gradio or Streamlit interfaces.',
  'TensorFlow / Keras': 'Trained the LSTM gait classifier in NGPME and the wheat-leaf image classifier.',
  PyTorch: 'Used for model experiments and fine-tuning when a project needs a different training loop.',
  'scikit-learn': 'Isolation Forest for gait anomaly detection, plus classical baselines and evaluation metrics.',
  'LSTM / Time-Series': 'The sequence model behind NGPME’s gait-pattern classifier.',
  'Isolation Forest': 'Flags irregular gait frames before they fold into the fall-risk score.',
  'Pandas / NumPy': 'Every dataset starts here — cleaning NASA POWER records and deriving biomechanical features.',
  'LLM Tool Orchestration': 'Wiring models, APIs and tools into end-to-end flows — the direction of my current product work.',
  OpenCV: 'Frame pipeline for crowd-density monitoring and gait-video analysis.',
  'MediaPipe Pose': 'Extracts 33 body landmarks from an ordinary phone video in NGPME.',
  YOLOv8: 'Person detector behind Crowd Density & Stampede Prevention.',
  'Image Processing': 'Crop, resize, threshold and compress frames before they reach a model.',
  'ffmpeg / Video IO': 'Annotating gait videos and preparing clips for analysis.',
  JavaScript: 'Browser interactions and Node services — from the voice assistant to this portfolio.',
  Java: 'CSE coursework and the java-lab repository of programs and experiments.',
  TypeScript: 'The default for new web work: sheaf, ShopLaunch, DocNudge and ATLAS Earth.',
  SQL: 'Queries for SQLite and Postgres catalogues, orders and demo datasets.',
  'C / C++': 'Foundational systems programming from my B.Tech coursework.',
  'React / Next.js': 'App Router powers the AIML Dashers studio, DocNudge, sheaf and ShopLaunch.',
  'Tailwind CSS': 'Fast, consistent UI across every recent product and this portfolio.',
  Gradio: 'The interface layer for NGPME, Bharat Health Detective Care and several ML demos.',
  Streamlit: 'Lightweight dashboards for CV apps such as crowd-density prevention.',
  'HTML / CSS': 'Hand-built static sites, including the dependency-free Dasher Voice marketing page.',
  'Framer Motion': 'The motion system here — reveals, modals, layout transitions and the scroll-progress glyph.',
  'Node.js / Express': 'Express backend for the Omnix voice assistant and zero-dependency build scripts.',
  SQLite: 'Local databases for Bharat Health Detective Care and the major project.',
  SQLAlchemy: 'Service-layer ORM for the healthcare platform — no SQL in UI callbacks.',
  Pydantic: 'Validation at the service boundary in the healthcare tooling.',
  'Plotly / Matplotlib': 'Gait charts, biomechanics plots and Monte-Carlo risk graphs.',
  'REST APIs': 'Wiring NASA POWER/GIBS, GitHub and product APIs into usable interfaces.',
  'Git / GitHub': 'Daily workflow; all source, this portfolio and my profile README live on GitHub.',
  Docker: 'Local Postgres and reproducible environments for platform work.',
  'Hugging Face Spaces': 'Hosted public demos, including the NGPME gait-analysis app.',
  'Vercel / Render': 'Deployment for sheaf, DocNudge, ShopLaunch, the studio and the voice assistant.',
  'Linux / Bash': 'Local tooling, shell scripts and server setup.',
}

export type CaseStudyBlock = { label: string; body: string }
export type CaseStudy = { summary: string; blocks: CaseStudyBlock[] }

export type Project = {
  slug: string
  title: string
  tagline: string
  description: string
  problem: string
  built: string
  why: string
  stack: string[]
  category: 'AI / ML' | 'Computer Vision' | 'Full-Stack' | 'DevTools' | 'Blockchain' | 'Hardware / Audio'
  featured: boolean
  year: string
  url?: string
  demo?: string
  stars?: number
  ascii: string
  accent: string
  metrics?: { label: string; value: string }[]
  caseStudy?: CaseStudy
}

/**
 * PianoLab — verified from github.com/chavansrikar/pianolab.
 * It is a browser instrument: there is no custom electronics in the repository,
 * so the "hardware" angle is the physical input/output boundary, not a BOM.
 */
const pianoDetail: CaseStudy = {
  summary:
    'A piano built from scratch in the browser — synthesis, timing, input, visualisation and learning tools — assembled through an AI-native engineering loop. No audio files, no dependencies, no build step.',
  blocks: [
    {
      label: 'Problem & motivation',
      body: 'A piano should be playable the moment you open a tab: no installation, no accounts, no sample library. The interesting engineering problem was making a generated instrument feel immediate — low-latency sound, notes that land in the right place visually, and practice tools that do not fight the player.',
    },
    {
      label: 'Interface / hardware boundary',
      body: 'There are no custom electronics in the repository. The physical interface is the machine the browser runs on: a computer keyboard, mouse or touchscreen for input and the device’s audio output for sound. That boundary mattered — keyboard geometry, key-repeat, touch focus and audio autoplay rules all had to be handled in software.',
    },
    {
      label: 'Software architecture',
      body: 'Three dependency-free files: index.html (structure), styles.css (themes, layout and key rendering) and app.js (audio engine, input, learning modes, recorder, settings). The AudioContext is created on the first user gesture with latencyHint: "interactive". Every scheduled event reads one audio clock; a single animation loop drives falling notes and key highlights from that same clock.',
    },
    {
      label: 'Input & output',
      body: 'Input: a contiguous keyboard mapping from C4 (A W S E D F T G Y H U J K O L P ; \' [ ]), click or drag for glissando, touch, sustain on Space, and octave shift. Output: six live-generated instruments — acoustic piano, electric piano, warm synth, organ, music box and plucked strings — plus a recorder and a live equalizer.',
    },
    {
      label: 'AI-assisted workflow',
      body: 'AI coding agents helped draft the first engine and UI passes, explain Web Audio timing behaviour and catch scheduling mistakes. Every change was reviewed in the source, run in a browser and checked by ear: agents compressed implementation time, but decisions about timing, input behaviour and correctness stayed human.',
    },
    {
      label: 'Challenges & lessons',
      body: 'Browser autoplay policy meant the audio context could only start on a real gesture. Timer throttling made setTimeout unreliable for music, so note playback and the metronome moved onto the audio clock with a look-ahead scheduler. Keeping visual notes aligned with sound, and keeping learning targets in sync when the octave changes, were the two bugs that taught the most.',
    },
  ],
}

export const pianoCaseStudy = {
  title: 'PianoLab — built from scratch',
  eyebrow: 'Featured engineering experiment',
  year: '2025 — 2026',
  repo: 'https://github.com/chavansrikar/pianolab',
  stack: ['JavaScript', 'Web Audio API', 'Audio-clock scheduling', 'CSS', 'Static hosting'],
  metrics: [
    { label: 'Audio files', value: '0' },
    { label: 'Dependencies', value: '0' },
    { label: 'Instruments', value: '6' },
  ],
  ...pianoDetail,
}

export const projects: Project[] = [
  {
    slug: 'pianolab',
    title: 'PianoLab — a browser piano built from scratch',
    tagline: 'An AI-native synthesis, timing and interaction experiment',
    description:
      'A complete piano in three dependency-free files: six live-synthesised instruments, audio-clock-accurate playback, a falling-note visualiser, a recorder and structured practice modes — built iteratively with AI agents and validated in the browser.',
    problem:
      'Make an instrument that works instantly in any browser with no audio assets, while keeping sound and visuals perfectly aligned under real-world browser timing constraints.',
    built:
      'An AudioContext created on the first gesture with interactive latency, all music scheduled on the audio clock, a single animation loop for visuals, a look-ahead metronome, keyboard/touch input with sustain and octave shift, six synth voices, a recorder and learn/practice modes with remappable keys and saved settings.',
    why:
      'It is a compact systems project: timing, state, input, synthesis and UI all have to agree. It is also a concrete example of using AI agents to accelerate implementation without handing over engineering judgment.',
    stack: ['JavaScript', 'Web Audio API', 'CSS', 'Audio scheduling', 'Static hosting'],
    category: 'Hardware / Audio',
    featured: true,
    year: '2026',
    url: pianoCaseStudy.repo,
    ascii: '♫',
    accent: 'from-amber-500/25 to-orange-600/10',
    metrics: [
      { label: 'Audio files', value: '0' },
      { label: 'Dependencies', value: '0' },
      { label: 'Instruments', value: '6' },
    ],
    caseStudy: pianoDetail,
  },
  {
    slug: 'atlas-earth',
    title: 'ATLAS Earth — Be An Earth System Trend Detective',
    tagline: 'NASA climate data, turned into plain-language trend answers',
    description:
      "First-place build at NASA Space Apps 2026 Warangal. Pick a NASA Earth variable and a place: ATLAS draws the 30-year record, measures the trend, tests whether it is real, and shows the same planet on a NASA Blue Marble globe.",
    problem:
      'NASA climate data is open but hard to read. Thirty-year records, dozens of variables and statistical tests stand between a person and a simple answer: what is changing here, and is it real?',
    built:
      "A full-stack TypeScript app over NASA POWER and NASA GIBS. It tests 25 variables at once with Benjamini–Hochberg correction, maps trends grid cell by grid cell, compares up to six places, and renders the globe with drag, zoom and monthly NASA imagery. A plain-language layer explains the rate, the significance and the limits.",
    why:
      'Turns open NASA data into answers a student, citizen or official can act on — what is changing, where, how much, and whether the trend survives a significance test.',
    stack: ['TypeScript', 'React', 'Three.js', '3d-tiles-renderer', 'NASA POWER', 'NASA GIBS', 'Vercel'],
    category: 'Full-Stack',
    featured: true,
    year: '2026',
    url: nasaAward.repo,
    demo: nasaAward.live,
    stars: 4,
    ascii: '🌍',
    accent: 'from-sky-500/25 to-blue-600/10',
    metrics: [
      { label: 'NASA variables', value: '25' },
      { label: 'Years of data', value: '30' },
      { label: 'Award', value: '1st' },
    ],
  },
  {
    slug: 'ngpme',
    title: 'NGPME — Prosthetic Mobility Enhancer',
    tagline: 'Turn a phone video into a gait-analysis report',
    description:
      'A video-based gait analysis system that turns a plain smartphone video into biomechanical insight — pose landmarks, 18+ metrics, an LSTM classifier, an Isolation Forest anomaly detector and a single fall-risk score.',
    problem:
      'Prosthetic users and clinicians need expensive motion-capture labs to assess gait quality and fall risk.',
    built:
      'MediaPipe extracts 33 body landmarks from every frame. The system derives 18+ biomechanical metrics — cadence, knee asymmetry, pelvic tilt range, stride variability and minimum toe clearance — then runs an LSTM classifier for gait pattern and an Isolation Forest for irregular movement. Output is an annotated HUD video, Plotly charts and a unified fall-risk score.',
    why: 'Makes biomechanical assessment accessible from a phone camera. No lab required.',
    stack: [
      'Python',
      'Gradio',
      'MediaPipe',
      'OpenCV',
      'TensorFlow',
      'scikit-learn',
      'SQLite',
      'ffmpeg',
    ],
    category: 'AI / ML',
    featured: true,
    year: '2025',
    url: 'https://github.com/chavansrikar/NGPME_major_project',
    demo: 'https://huggingface.co/spaces/srikarrr/NGPME_major_project',
    stars: 0,
    ascii: '🦿',
    accent: 'from-cyan-500/25 to-blue-600/10',
    metrics: [
      { label: 'Landmarks', value: '33' },
      { label: 'Biomech metrics', value: '18+' },
      { label: 'Risk score', value: '0-100' },
    ],
  },
  {
    slug: 'bharat-health',
    title: 'Bharat Health Detective Care',
    tagline: 'A district-level health operations operating picture',
    description:
      'An integrated healthcare operations and public-health intelligence workspace. 17 screens covering infrastructure, workforce, screening, diagnostics, referrals, campaigns, employment, analytics and a consent-led citizen portal — all computed live from a local SQLite database.',
    problem:
      'Public-health capacity is invisible. Facilities, workforce, screening and referrals live in silos, so gaps go unnoticed.',
    built:
      'Gradio 5 UI over a strict service layer and SQLAlchemy 2 ORM — UI callbacks contain no SQL. 8 role-based workspaces, a referral state machine with urgent-destination safety rules, 12 CSV report exports, and a deterministic demo reset.',
    why:
      'Turns fragmented capacity into one governed picture that an administrator can act on.',
    stack: ['Python', 'Gradio 5', 'SQLAlchemy', 'SQLite', 'Pydantic', 'Pandas', 'Plotly'],
    category: 'AI / ML',
    featured: true,
    year: '2026',
    url: 'https://github.com/chavansrikar/Bharat-Health-Detective-Care',
    stars: 0,
    ascii: '🏥',
    accent: 'from-emerald-500/25 to-teal-600/10',
    metrics: [
      { label: 'Screens', value: '17' },
      { label: 'Roles', value: '8' },
      { label: 'CSV exports', value: '12' },
    ],
  },
  {
    slug: 'dr-shalini',
    title: "Dr. Shalini's Homoeopathy",
    tagline: 'A production clinic site with a no-code content editor',
    description:
      'A complete rebuild of a live homoeopathy clinic website on Next.js 15 with an embedded Sanity Studio, so the practice owner can publish articles and edit copy without touching code.',
    problem:
      'The clinic needed a fast, modern site with an editing path that required zero developer time.',
    built:
      'Next.js 15 App Router, TypeScript, Tailwind CSS 4, Sanity headless CMS with embedded Studio, Framer Motion transitions, react-hook-form + Zod validation, and Vercel deployment.',
    why:
      'Real, live, client-facing production work — not a toy demo.',
    stack: ['Next.js 15', 'TypeScript', 'Tailwind 4', 'Sanity CMS', 'Framer Motion', 'Vercel'],
    category: 'Full-Stack',
    featured: true,
    year: '2026',
    url: 'https://github.com/chavansrikar/Dr_shalini',
    demo: 'https://www.drshalinis.com',
    stars: 0,
    ascii: '🌿',
    accent: 'from-pink-500/25 to-rose-600/10',
    metrics: [
      { label: 'Live site', value: 'YES' },
      { label: 'CMS', value: 'Sanity' },
      { label: 'Editor at', value: '/admin' },
    ],
  },
  {
    slug: 'nostromo-guard',
    title: 'Nostromo Guard',
    tagline: 'Pre-flight smart-contract risk audit, fully offline',
    description:
      'A privacy-first DeFi risk optimizer that heuristically audits smart contract code and simulates liquidity and volatility trends — nothing ever leaves the machine.',
    problem:
      'DeFi launchpads and investors have no fast, local way to sanity-check a contract before committing funds.',
    built:
      'A custom regex heuristic engine scanning for reentrancy, `tx.origin` phishing and unchecked external calls, producing a 0–100 risk score, plus a Monte-Carlo random walk simulating 30-day TVL with automatic liquidity-crunch detection.',
    why: 'Instant, zero-cost, offline risk signal before you deploy or invest.',
    stack: ['Python', 'Gradio', 'Regex Heuristics', 'Monte Carlo', 'Matplotlib'],
    category: 'Blockchain',
    featured: true,
    year: '2025',
    url: 'https://github.com/chavansrikar/Nostromo-Guard-AI-Powered-DeFi-Risk-Optimizer',
    stars: 0,
    ascii: '🛡️',
    accent: 'from-purple-500/25 to-orange-600/10',
    metrics: [
      { label: 'Risk score', value: '0-100' },
      { label: 'TVL horizon', value: '30d' },
      { label: 'Network calls', value: '0' },
    ],
  },
  {
    slug: 'crowd-density',
    title: 'Crowd Density & Stampede Prevention',
    tagline: 'Real-time crowd monitoring with pre-threshold alerts',
    description:
      'A YOLOv8 + OpenCV Streamlit application that detects people in a video feed, computes crowd density and raises alerts before density crosses unsafe thresholds.',
    problem:
      'Overcrowding at events and public spaces is a real safety hazard that is hard to monitor manually.',
    built:
      'Ultralytics YOLOv8 person detection over an OpenCV frame pipeline, with NumPy-based density estimation, threshold alerting and a friendly local Streamlit interface.',
    why: 'A lightweight, easy-to-run demo of applied CV for public safety.',
    stack: ['Python', 'Streamlit', 'YOLOv8', 'OpenCV', 'NumPy'],
    category: 'Computer Vision',
    featured: false,
    year: '2025',
    url: 'https://github.com/chavansrikar/crowd-density-prevention',
    stars: 1,
    ascii: '👥',
    accent: 'from-lime-500/25 to-green-600/10',
    metrics: [
      { label: 'Detector', value: 'YOLOv8' },
      { label: 'Interface', value: 'Streamlit' },
      { label: 'Runs', value: 'Local' },
    ],
  },
  {
    slug: 'omnix',
    title: 'Omnix Voice Assistant',
    tagline: 'A browser voice assistant with speech in and speech out',
    description:
      'A voice-controlled virtual assistant using the Web Speech API for both recognition and synthesis — opens sites, runs quick Google and YouTube searches and answers back out loud. Led a team of six on this.',
    problem:
      'Most voice-assistant tutorials stop at recognition and never reach real usability.',
    built:
      'HTML5, CSS3 and ES6 on the front with an Express Node backend, Web Speech API for recognition and TTS, and a modern animated interface. Deployed on Render.',
    why: 'Team-lead project for the Diploma College Project Expo — architecture, coordination and prototyping were mine.',
    stack: ['JavaScript', 'Node.js', 'Express', 'Web Speech API'],
    category: 'Full-Stack',
    featured: false,
    year: '2025',
    url: 'https://github.com/chavansrikar/project-on-voice-assistant',
    demo: 'https://project-on-voice-assistant-060.onrender.com/',
    stars: 1,
    ascii: '🎙️',
    accent: 'from-indigo-500/25 to-violet-600/10',
    metrics: [
      { label: 'Team size', value: '6' },
      { label: 'Role', value: 'Lead' },
      { label: 'Voice I/O', value: '2-way' },
    ],
  },
  {
    slug: 'wheat-disease',
    title: 'Automated Wheat Disease Detection',
    tagline: 'Upload a wheat leaf photo, get a diagnosis',
    description:
      'An end-to-end deep-learning pipeline with a Gradio front end that classifies wheat leaf images into disease categories.',
    problem: 'Farmers need a fast, low-cost way to identify crop disease before it spreads.',
    built:
      'A convolutional image classifier wrapped in a Gradio interface so diagnosis is as simple as uploading a photo.',
    why: 'Lowers the barrier from "something is wrong" to "here is what it is".',
    stack: ['Python', 'Gradio', 'Deep Learning', 'Computer Vision'],
    category: 'AI / ML',
    featured: false,
    year: '2026',
    url: 'https://github.com/chavansrikar/Automated-Wheat-Disease-Detection',
    stars: 0,
    ascii: '🌾',
    accent: 'from-yellow-500/25 to-purple-600/10',
    metrics: [
      { label: 'Input', value: '1 photo' },
      { label: 'Output', value: 'Disease' },
      { label: 'Interface', value: 'Gradio' },
    ],
  },
  {
    slug: 'error-explainer',
    title: 'Universal Error Explainer',
    tagline: 'Stack traces translated into plain language',
    description:
      'A web-based platform that explains programming errors across Python, Java, C/C++, JavaScript and SQL, plus a general fallback, with concise, beginner-friendly explanations and debugging tips.',
    problem:
      'Beginners get stuck on cryptic errors from Python, Java, C/C++, JavaScript, SQL or general programming, with no single place to understand them.',
    built:
      'A Python web application with a curated error-pattern matching engine covering five languages plus a general fallback, fully browser-accessible with no local setup required.',
    why: 'Built for people who are still learning to read a stack trace.',
    stack: ['Python', 'Web', 'NLP Rules'],
    category: 'DevTools',
    featured: false,
    year: '2025',
    url: 'https://github.com/chavansrikar/universal-error-explainer-tool',
    stars: 2,
    ascii: '🐞',
    accent: 'from-rose-500/25 to-pink-600/10',
    metrics: [
      { label: 'Languages', value: '5+' },
      { label: 'Access', value: 'Browser' },
      { label: 'Stars', value: '2' },
    ],
  },
  {
    slug: 'tools-for-hackathon',
    title: 'Tools-For-Hackathon',
    tagline: 'The 35+ toolkit behind fast builds',
    description:
      'A curated, battle-tested list of 35+ tools, websites and frameworks for winning hackathons — from pitch decks and prototyping to deployment, AI tooling and backend shortcuts.',
    problem: 'Under a hackathon deadline, discovering the right tool is itself a bottleneck.',
    built:
      'A carefully organised reference across pitching, UI/UX, AI and LLM frameworks, datasets and models, backend APIs and databases, deployment and hosting, and development tooling.',
    why: 'The exact toolkit I use to go from idea to working prototype fast — shared so others can move just as fast.',
    stack: ['Markdown', 'Open Source', 'Community'],
    category: 'DevTools',
    featured: false,
    year: '2025',
    url: 'https://github.com/chavansrikar/Tools-For-Hackathon',
    stars: 4,
    ascii: '🧰',
    accent: 'from-cyan-500/25 to-sky-600/10',
    metrics: [
      { label: 'Tools', value: '35+' },
      { label: 'Stars', value: '4' },
      { label: 'Forks', value: '0' },
    ],
  },
]

/* ------------------------------------------------------------------
   Recent builds — products and sites shipped after the ATLAS award.
   Only links that were verified live are included here.
------------------------------------------------------------------ */
export type Build = {
  slug: string
  name: string
  kind: 'Product' | 'Platform' | 'Studio' | 'SaaS' | 'Client' | 'Profile' | 'Showcase'
  status: 'Live' | 'Beta' | 'Building'
  year: string
  tagline: string
  description: string
  stack: string[]
  live?: string
  repo?: string
  ascii: string
  accent: string
  metrics?: { label: string; value: string }[]
}

export const recentBuilds: Build[] = [
  {
    slug: 'rustrush',
    name: 'RustRush 2.0',
    kind: 'Showcase',
    status: 'Live',
    year: '2026',
    tagline: 'Rust, running for real in your browser.',
    description:
      'A mobile-first Rust learning showcase: a six-chapter ownership course, an interactive borrow-checker lab, a live 3D Ferris Reactor in Three.js, and playable demos compiled from real Rust to WebAssembly — plus a std-only Rust CLI that searches codebases in parallel.',
    stack: ['Rust', 'WebAssembly', 'Three.js', 'React', 'TypeScript', 'Vite'],
    live: 'https://rust-power-showcase.vercel.app',
    repo: 'https://github.com/chavansrikar/rust-power-showcase',
    ascii: '🦀',
    accent: 'from-orange-500/25 to-amber-600/10',
    metrics: [
      { label: 'Rust tests', value: '42' },
      { label: 'Chapters', value: '6' },
      { label: 'Speedup', value: '3.4x' },
    ],
  },
  {
    slug: 'sheaf',
    name: 'sheaf — PDF Nest',
    kind: 'Product',
    status: 'Live',
    year: '2026',
    tagline: '21 PDF tools. Zero uploads.',
    description:
      'A browser-only PDF, image and Word toolkit — merge, split, sign, convert, compress and reorganise documents. pdf-lib and pdf.js do the work inside the tab: no upload endpoint, no account, no watermarks, and every tool free forever.',
    stack: ['Next.js 16', 'React 19', 'pdf-lib', 'pdf.js', 'TypeScript', 'Vercel'],
    live: 'https://sheaf.aimldashers.design/',
    ascii: '▤',
    accent: 'from-sky-500/25 to-teal-600/10',
    metrics: [
      { label: 'Tools', value: '21' },
      { label: 'Uploads', value: '0' },
      { label: 'Cost', value: 'Free' },
    ],
  },
  {
    slug: 'shoplaunch',
    name: 'ShopLaunch',
    kind: 'Platform',
    status: 'Live',
    year: '2026',
    tagline: 'One JSON file becomes a bilingual shop website.',
    description:
      'A productised website service for local shops, plus a self-serve multi-tenant platform. Owners get a private Content Studio, a catalogue, an order inbox and a storefront on their own subdomain — in English and Telugu.',
    stack: ['Next.js 16', 'React 19', 'Postgres', 'Vercel', 'Node.js'],
    live: 'https://shoplaunch-in.vercel.app',
    ascii: '▣',
    accent: 'from-emerald-500/25 to-lime-600/10',
    metrics: [
      { label: 'Delivery', value: '48h' },
      { label: 'Languages', value: 'EN / TE' },
      { label: 'Tenants', value: 'Multi' },
    ],
  },
  {
    slug: 'aiml-dashers',
    name: 'AIML Dashers',
    kind: 'Studio',
    status: 'Live',
    year: '2026',
    tagline: 'A product studio with a free learning community.',
    description:
      'The studio’s public home: case studies for PDF Nest and DocNudge, services, process, pricing and a project enquiry path — alongside the community page for courses, hackathon alerts and AI/ML guidance. Twelve routes, no CMS and no client-side tracking.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind', 'Vercel'],
    live: 'https://aimldashers.design',
    ascii: '◆',
    accent: 'from-purple-500/25 to-indigo-600/10',
    metrics: [
      { label: 'Routes', value: '12' },
      { label: 'Tracking', value: 'None' },
      { label: 'CMS', value: 'None' },
    ],
  },
  {
    slug: 'docnudge',
    name: 'DocNudge',
    kind: 'SaaS',
    status: 'Beta',
    year: '2026',
    tagline: 'Stop chasing clients for documents.',
    description:
      'A focused SaaS for bookkeepers: one private client link, reusable checklists and automatic reminders until the job is done. Clients never create an account, and files stay in private Blob storage with authenticated downloads.',
    stack: ['Next.js 16', 'Vercel Blob', 'Resend', 'Tailwind 4', 'jose'],
    live: 'https://docnudge-beta.vercel.app',
    ascii: '✉',
    accent: 'from-amber-500/25 to-orange-600/10',
    metrics: [
      { label: 'Max reminders', value: '3' },
      { label: 'Client signup', value: 'None' },
      { label: 'Files', value: 'Private' },
    ],
  },
  {
    slug: 'profile-readme',
    name: 'GitHub Profile README',
    kind: 'Profile',
    status: 'Live',
    year: '2026',
    tagline: 'An animated profile that needs no JavaScript.',
    description:
      'A self-contained GitHub profile with an animated SVG hero in light/dark and desktop/mobile variants, a complete project index and a deep link into ATLAS Earth’s live globe — all shipped inside the profile repository.',
    stack: ['GitHub', 'SVG', 'Responsive', 'ASCII'],
    repo: 'https://github.com/chavansrikar/chavansrikar',
    ascii: '◈',
    accent: 'from-cyan-500/25 to-violet-600/10',
    metrics: [
      { label: 'Variants', value: '4' },
      { label: 'JavaScript', value: '0' },
      { label: 'Globe', value: 'Live' },
    ],
  },
  {
    slug: 'ganesha-frames',
    name: 'Sri Ganesha Photo Frames',
    kind: 'Client',
    status: 'Building',
    year: '2026',
    tagline: 'A bilingual devotional storefront with a real inventory ledger.',
    description:
      'A React storefront for a local photo-frame shop: English and Telugu cataloguing, WhatsApp checkout, an installable PWA, compressed photo uploads and an owner workspace with stock history, reorder levels and CSV export.',
    stack: ['React 19', 'TypeScript', 'Supabase', 'Vite', 'Tailwind 4'],
    ascii: '✦',
    accent: 'from-pink-500/25 to-rose-600/10',
    metrics: [
      { label: 'Languages', value: 'EN / TE' },
      { label: 'Installable', value: 'PWA' },
      { label: 'Stock', value: 'Ledger' },
    ],
  },
]

export type TimelineEntry = {
  period: string
  title: string
  org: string
  location: string
  points: string[]
  type: 'work' | 'education' | 'certification' | 'achievement'
  current?: boolean
}

export const timeline: TimelineEntry[] = [
  {
    period: '2026 — Present',
    title: 'B.Tech — Computer Science & Engineering (Lateral Entry)',
    org: 'ACE Engineering College',
    location: 'Hyderabad, India',
    points: [
      'Entered through the lateral entry route after finishing the AI & ML diploma.',
      'Rank 1965 in the TG ECET (CBT) entrance exam — ACE Engineering College, Hyderabad.',
      'Chose CSE to get past the model layer and understand the hardware architecture and infrastructure underneath it.',
      'Building towards solutions that contribute to Viksit Bharat 2047.',
    ],
    type: 'education',
    current: true,
  },
  {
    period: '2026',
    title: 'NASA Space Apps Challenge 2026 — First Place',
    org: 'NASA Space Apps · Warangal Local Event',
    location: 'Warangal, Telangana',
    points: [
      'Won first place with Team Ace Azael for ATLAS Earth — Be An Earth System Trend Detective.',
      "Built a working NASA data product for the event: 25 NASA POWER variables, Sen's slope and Mann–Kendall significance tests, and a NASA Blue Marble globe.",
      'Certificate of Appreciation awarded at the Warangal local event, 14–15 November 2026.',
    ],
    type: 'achievement',
  },
  {
    period: '2025 — 2026',
    title: 'PianoLab — a piano built from scratch',
    org: 'Independent engineering experiment',
    location: 'Browser / Web Audio',
    points: [
      'Built a dependency-free browser piano: six synthesised instruments, audio-clock scheduling, a look-ahead metronome, a recorder and practice modes.',
      'Used AI agents for first passes and debugging, then reviewed and validated every change in the browser and by ear.',
      'Lesson: browser timer throttling makes setTimeout unreliable for music — timing has to live on the audio clock, with visuals driven from that same source.',
    ],
    type: 'achievement',
  },
  {
    period: '2023 — 2026',
    title: 'AI & ML Diploma',
    org: 'Samskruti College, Ghatkesar',
    location: 'Hyderabad, India',
    points: [
      'Completed the AI & Machine Learning diploma — computer vision, deep learning, model tuning and applied ML engineering.',
      'Final-year project: NGPME, a video-based gait analysis blueprint for prosthetic users.',
      'Published the Bharat Health Detective Care healthcare operations platform as the capstone build.',
    ],
    type: 'education',
  },
  {
    period: '2025 — 2026',
    title: 'GeeksforGeeks Connect — Cloud & Serverless Session',
    org: 'GfG Connect',
    location: 'Remote',
    points: [
      'An 8-minute 1:1 with GfG Expert Shivam Kumar Jha.',
      'Discussed taking end-to-end projects to the cloud, including cloud deployment and AWS Lambda for ML models.',
      'Framed around my AI/ML work and studies at Samskruti College.',
    ],
    type: 'work',
  },
  {
    period: '2025 — 2026',
    title: 'Infosys Springboard — Intro to Deep Learning',
    org: 'Infosys',
    location: 'Virtual',
    points: [
      'Completed Introduction to Deep Learning through Infosys Springboard.',
      'Completed Introduction to AI on the same day.',
    ],
    type: 'certification',
  },
  {
    period: '2025 — 2026',
    title: 'Infosys Foundation — Centum Foundation, SkillUp',
    org: 'Infosys Foundation',
    location: 'Remote',
    points: [
      'Selected for the SkillUp skills track focused on job-ready applied technology skills.',
    ],
    type: 'certification',
  },
  {
    period: '2025',
    title: 'Omnix Voice Assistant — Team Lead',
    org: 'Diploma 2nd Year College Project Expo',
    location: 'Hyderabad, India',
    points: [
      'Led and coordinated a team of six through architecture, prototyping and the expo demo.',
      'Built the Web Speech API recognition and synthesis pipeline with an Express backend.',
    ],
    type: 'achievement',
  },
  {
    period: '2026',
    title: 'TG ECET — Rank 1965',
    org: 'Telangana Common Entrance Test (CBT)',
    location: 'Telangana, India',
    points: [
      'Ranked 1965 in the computer-based entrance exam that secured the lateral entry seat at ACE Engineering College.',
    ],
    type: 'achievement',
  },
  {
    period: '2025 — 2026',
    title: 'VBYLD 2026 — Viksit Bharat Young Leaders Dialogue',
    org: 'VBYLD 2026 · State Level Championship',
    location: 'Hyderabad, Telangana',
    points: [
      'Represented Yadadri Bhuvanagiri at the State Level Championship in Hyderabad.',
      'Pitched #AatmanirbharBharat — AI and ML for real-world challenges.',
      'Out of 13 participants in the theme, selected among 8 for the final interview round; reached the state-level final interview round (8 of 13) but was not selected for the national round.',
    ],
    type: 'achievement',
  },
  {
    period: '2026',
    title: 'My Bharat Budget Quest — 83%',
    org: 'MY Bharat · National-level quizzes',
    location: 'National Level',
    points: [
      'Took two national-level quizzes by MY Bharat — the Budget Quest (scored 83%) and the Commonwealth Quiz.',
      'The fast-paced Commonwealth format tested speed and presence of mind as much as knowledge.',
      'Strengthened understanding of national highway expansion (around 1.45 lakh km), continued defence allocation and the growing role of youth in the MY Bharat mission.',
    ],
    type: 'achievement',
  },
  {
    period: '2025 — Present',
    title: 'GeeksforGeeks Community',
    org: 'GfG Connect',
    location: 'Remote',
    points: [
      'Regular contributor to the developer community through GfG Connect and practice tracks.',
    ],
    type: 'achievement',
  },
]

export type Achievement = {
  title: string
  detail: string
  emoji: string
  href?: string
}

export const achievements: Achievement[] = [
  {
    title: 'NASA Space Apps 2026 — First Place',
    detail: 'Warangal local event · ATLAS Earth',
    emoji: '🛰️',
    href: 'https://atlas-ace-azael.vercel.app/',
  },
  {
    title: 'VBYLD 2026 — Participation Certificate',
    detail: 'State Level Championship · 8 of 13 in theme',
    emoji: '🏆',
    href: 'https://lnkd.in/p/d5VwF7Dm',
  },
  {
    title: 'My Bharat Budget Quest — 83%',
    detail: 'MY Bharat · two national-level quizzes',
    emoji: '📊',
    href: 'https://www.linkedin.com/posts/chavansrikar_learningneverstops-mybharat-budget2026-activity-7424484938600615936-MoEO',
  },
  {
    title: 'Infosys Springboard',
    detail: 'Intro to Deep Learning · 2025',
    emoji: '🧠',
  },
  {
    title: 'Infosys Foundation SkillUp',
    detail: 'Centum Foundation skills track',
    emoji: '🌱',
  },
  {
    title: 'GfG Connect — Cloud Session',
    detail: '1:1 on AWS Lambda & cloud deployment',
    emoji: '🔵',
  },
  {
    title: 'Qubic Nostromo Launchpad',
    detail: 'Hackathon — Nostromo Guard prototype',
    emoji: '🛡️',
  },
  {
    title: 'GeeksforGeeks Connect',
    detail: 'Community contributor',
    emoji: '💻',
  },
  {
    title: 'Pull Shark',
    detail: 'GitHub achievement — merged PRs',
    emoji: '🦈',
  },
]

/** Posts published on LinkedIn — surfaced as a writing feed. */
export type Post = {
  title: string
  excerpt: string
  tags: string[]
  platform: 'LinkedIn'
  date?: string
  url: string
}

/** Where the LinkedIn post lives. */
const POST_URL = 'https://www.linkedin.com/in/chavansrikar/recent-activity/all/'

/** Verified permalinks for individual posts. */
const POST_LINKS: Record<string, string> = {
  'My Bharat Budget Quest 2026':
    'https://www.linkedin.com/posts/chavansrikar_learningneverstops-mybharat-budget2026-activity-7424484938600615936-MoEO',
  'Moving from Localhost to the Cloud':
    'https://www.linkedin.com/posts/chavansrikar_geeksforgeeks-gfgconnect-awslambda-activity-7415405898216443905-EqSX',
  'Infosys Springboard — Deep Learning':
    'https://www.linkedin.com/posts/chavan-srikar-b394732bb_course-completion-certificate-from-infosys-activity-7334961888876736512-sK01',
  'From State-Level Presentations to National Aspirations — My VBYLD 2026 Journey!':
    'https://lnkd.in/p/d5VwF7Dm',
}

/** ASCII illustration per post, shown in the feed panel. */
export const postArt: Record<string, string[]> = {
  'From State-Level Presentations to National Aspirations — My VBYLD 2026 Journey!': [
    '      ╔═══════════╗',
    '   ╔══╣  ▄▄▄▄▄▄▄▄  ╠══╗',
    '   ║  ║  █ V B Y L D  ║  ║',
    '   ║  ╚══╤═══════╤══╝  ║',
    '   ║     │ 8 / 13 │     ║',
    '   ║  ╔══╧═══════╧══╗  ║',
    '   ╚══╣  ★ 8 / 13  ╠══╝',
    '      ╚═══════╤═════╝',
    '              ▼',
  ],
  'My Bharat Budget Quest 2026': [
    '  ╭───────╮',
    '  │ ███▓▓░ │',
    '  │ ▓▓░░░░ │',
    '  ╰───┬───╯',
    '    ₹ │ ₹   ',
    '  ┌───┴───┐ ',
    '  │ budget │ ',
  ],
  'Moving from Localhost to the Cloud': [
    '      ╭────╮',
    '      │  ↓  │',
    '   ╭──┴────┴──╮',
    '   │  λ deploy │',
    '   ╰──┬────┬──╯',
    '      │    │',
    '  local     prod',
  ],
  'Infosys Springboard — Deep Learning': [
    '   ●───●───●',
    '   │╲  │  ╱│',
    '   │ ╲ │ ╱ │',
    '   ●───●───●',
    '   │╱  │  ╲│',
    '   │╱  │  ╲│',
    '   ●───●───●',
  ],
  'Infosys Foundation SkillUp — Centum Foundation': [
    '            ╱▔╲',
    '         ╱▔▔▔▔╲',
    '      ╱▔▔▔▔▔▔▔▔╲',
    '   ╱▔▔▔▔▔▔▔▔▔▔▔▔▔╲',
    '  ╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔╲',
    ' ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔',
    '        ▲ skill',
  ],
  'Turning Ideas Into Impactful Startup Plans': [
    '      ▲',
    '     ▄█▄',
    '    ▀███▀',
    '   ▄█████▄',
    '  ▀███████▀',
    ' ░░░░░░░░░░',
    '    ╱    ╲',
  ],
}

/** Small single-character mark per post, shown in the feed list. */
export const postGlyph: Record<string, string> = {
  'From State-Level Presentations to National Aspirations — My VBYLD 2026 Journey!': '★',
  'My Bharat Budget Quest 2026': '$',
  'Moving from Localhost to the Cloud': '~',
  'Infosys Springboard — Deep Learning': '*',
  'Infosys Foundation SkillUp — Centum Foundation': '^',
  'Turning Ideas Into Impactful Startup Plans': '>',
}

export const posts: Post[] = [
  {
    title: 'From State-Level Presentations to National Aspirations — My VBYLD 2026 Journey!',
    excerpt:
      'Representing Yadadri Bhuvanagiri at the State Level Championship of the Viksit Bharat Young Leaders Dialogue 2026 in Hyderabad. I pitched #AatmanirbharBharat — AI and ML for real-world challenges. Out of 13 participants in the theme, I was selected among 8 for the final interview round; I reached the state-level final interview round (8 of 13) but was not selected for the national round.',
    tags: [
      '#VBYLD2026',
      '#AatmanirbharBharat',
      '#ViksitBharat2047',
      '#MyBharat',
      '#YoungLeaders',
      '#AIML',
    ],
    platform: 'LinkedIn',
    date: '2026',
    url: POST_LINKS['From State-Level Presentations to National Aspirations — My VBYLD 2026 Journey!'],
  },
  {
    title: 'My Bharat Budget Quest 2026',
    excerpt:
      'Budget insights were already on my radar from 1st February, and I got the chance to take two national-level quizzes by MY Bharat. The Budget Quest went well (83%); the Commonwealth Quiz tested speed and presence of mind — a reminder that quick decisions matter as much as deep analysis.',
    tags: ['#MyBharat', '#Budget2026', '#SpeedQuiz', '#LearningNeverStops', '#ViksitBharat'],
    platform: 'LinkedIn',
    date: '2026',
    url: POST_LINKS['My Bharat Budget Quest 2026'],
  },
  {
    title: 'Moving from Localhost to the Cloud',
    excerpt:
      'My 1:1 session with a GfG Expert. As an AI/ML student, I know that building a model is only 50% of the work — the real challenge is making that model accessible to the world.',
    tags: ['#GeeksforGeeks', '#GfGConnect', '#AWSLambda', '#CloudComputing', '#AIML'],
    platform: 'LinkedIn',
    date: '2026',
    url: POST_LINKS['Moving from Localhost to the Cloud'],
  },
  {
    title: 'Infosys Springboard — Deep Learning',
    excerpt:
      'Feeling proud of my progress and thankful to Infosys for making this journey free and valuable. Completed Introduction to Deep Learning and Introduction to AI on the same day through Infosys Springboard.',
    tags: ['#DeepLearning', '#InfosysSpringboard', '#NeuralNetworks', '#CertificateEarned'],
    platform: 'LinkedIn',
    date: '2025',
    url: POST_LINKS['Infosys Springboard — Deep Learning'],
  },
  {
    title: 'Infosys Foundation SkillUp — Centum Foundation',
    excerpt:
      'Selected for the Centum Foundation SkillUp track as an AI & ML diploma student — job-ready applied technology skills, funded end to end.',
    tags: ['#SkillUp', '#InfosysFoundation', '#CentumFoundation', '#AIML'],
    platform: 'LinkedIn',
    date: '2025',
    url: POST_URL,
  },
  {
    title: 'Turning Ideas Into Impactful Startup Plans',
    excerpt:
      'As an AI & ML diploma student at Samskruti College, Ghatkesar, my focus is on turning innovative ideas into startup plans that survive contact with real users.',
    tags: ['#PassionateCoder', '#Startup', '#AIML'],
    platform: 'LinkedIn',
    date: '2026',
    url: POST_URL,
  },
]

/** VBYLD 2026 — state championship details. */
export const myBharat = {
  theme: 'Aatmanirbhar Bharat — AI & ML for real-world challenges',
  role: 'Represented Yadadri Bhuvanagiri',
  status: 'State level · not selected for the national round',
  programme: 'VBYLD 2026 — State Level Championship',
  organiser: 'Viksit Bharat Young Leaders Dialogue 2026',
  initiative: 'Viksit Bharat Young Leaders Dialogue (VBYLD) 2026',
  district: 'Yadadri Bhuvanagiri',
  link: 'https://lnkd.in/p/d5VwF7Dm',
} as const

export type GitHubRepo = {
  name: string
  description: string
  language: string
  stars: number
  forks: number
  html_url: string
  updated_at: string
  topics?: string[]
}

/** Fallback snapshot of the GitHub repos API, used if the live request fails. */
export const repoFallback: GitHubRepo[] = [
  {
    name: "rust-power-showcase",
    description: "RustRush 2.0 \u2014 mobile-first Rust learning showcase with a live 3D Ferris Reactor, interactive ownership lab, and playable demos compiled from real Rust to WebAssembly.",
    language: "Rust",
    stars: 3,
    forks: 0,
    html_url: "https://github.com/chavansrikar/rust-power-showcase",
    updated_at: "2026-12-17",
  },
  {
    name: "foilsim-rs",
    description: "Airfoil aerodynamics simulator in Rust: panel-method solver, animated WebAssembly web app, native CLI.",
    language: "Rust",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/foilsim-rs",
    updated_at: "2026-12-16",
  },
  {
    name: "vibe-coding-tools",
    description: "210 free AI tools for vibe coding \u2014 prompt-to-app builders, agents, editors, local models, hosting. Guides, limits, examples.",
    language: "Python",
    stars: 6,
    forks: 1,
    html_url: "https://github.com/chavansrikar/vibe-coding-tools",
    updated_at: "2026-12-13",
  },
  {
    name: "prepvela",
    description: "",
    language: "TypeScript",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/prepvela",
    updated_at: "2026-12-11",
  },
  {
    name: "pianolab",
    description: "Browser piano built from scratch \u2014 Web Audio synthesis, timing, recorder and practice modes.",
    language: "JavaScript",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/pianolab",
    updated_at: "2026-12-10",
  },
  {
    name: "morrow-todo",
    description: "",
    language: "HTML",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/morrow-todo",
    updated_at: "2026-12-09",
  },
  {
    name: "yugmora26-demos",
    description: "",
    language: "JavaScript",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/yugmora26-demos",
    updated_at: "2026-12-07",
  },
  {
    name: "ace-freelance-hub",
    description: "",
    language: "TypeScript",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/ace-freelance-hub",
    updated_at: "2026-12-05",
  },
  {
    name: "careeros",
    description: "",
    language: "HTML",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/careeros",
    updated_at: "2026-12-04",
  },
  {
    name: "prompt-wars-demo-skills",
    description: "",
    language: "None",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/prompt-wars-demo-skills",
    updated_at: "2026-12-02",
  },
  {
    name: "prompt-wars-todo-demo",
    description: "",
    language: "JavaScript",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/prompt-wars-todo-demo",
    updated_at: "2026-12-02",
  },
  {
    name: "my-project",
    description: "Early Python experiments.",
    language: "Python",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/my-project",
    updated_at: "2026-11-29",
  },
  {
    name: "vighnaraja",
    description: "Gradio / Hugging Face Space configuration project.",
    language: "Python",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/vighnaraja",
    updated_at: "2026-11-29",
  },
  {
    name: "nexus",
    description: "Fork of karthikwho/nexus \u2014 on-device AI runtime (Android/Kotlin, llama.cpp)",
    language: "None",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/nexus",
    updated_at: "2026-11-29",
  },
  {
    name: "Dr_shalini",
    description: "Modern clinic website rebuild with embedded Sanity content studio.",
    language: "TypeScript",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/Dr_shalini",
    updated_at: "2026-11-29",
  },
  {
    name: "Bharat-Health-Detective-Care",
    description: "District healthcare operations and public-health intelligence platform with a citizen portal.",
    language: "Python",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/Bharat-Health-Detective-Care",
    updated_at: "2026-11-29",
  },
  {
    name: "chavansrikar",
    description: "GitHub profile repository.",
    language: "None",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/chavansrikar",
    updated_at: "2026-11-29",
  },
  {
    name: "portfolio",
    description: "Animated portfolio of Chavan Srikar \u2014 AI generalist & full-stack builder.",
    language: "TypeScript",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/portfolio",
    updated_at: "2026-11-29",
  },
  {
    name: "Be-An-Earth-System-Trend-Detective-Team-Ace-Azael",
    description: "NASA Space Apps 2026 Warangal first-place build \u2014 ATLAS Earth trend detective.",
    language: "TypeScript",
    stars: 4,
    forks: 0,
    html_url: "https://github.com/chavansrikar/Be-An-Earth-System-Trend-Detective-Team-Ace-Azael",
    updated_at: "2026-11-19",
  },
  {
    name: "java-lab",
    description: "Java lab experiments and programs.",
    language: "Java",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/java-lab",
    updated_at: "2026-10-06",
  },
  {
    name: "Tools-For-Hackathon",
    description: "A curated list of 35+ tools to take a hackathon from pitch to deployment; README lists 60.",
    language: "None",
    stars: 4,
    forks: 0,
    html_url: "https://github.com/chavansrikar/Tools-For-Hackathon",
    updated_at: "2026-09-24",
  },
  {
    name: "sticker-sheet-generator",
    description: "Utility for generating printable sticker and label sheets.",
    language: "Python",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/sticker-sheet-generator",
    updated_at: "2026-06-12",
  },
  {
    name: "python-dsa-journey",
    description: "I started learning Python with DSA on my own to gain practical knowledge beyond the theory",
    language: "Python",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/python-dsa-journey",
    updated_at: "2026-05-28",
  },
  {
    name: "Automated-Wheat-Disease-Detection",
    description: "Deep learning wheat leaf disease classification with a Gradio UI.",
    language: "Python",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/Automated-Wheat-Disease-Detection",
    updated_at: "2026-02-06",
  },
  {
    name: "RoadSafe-Analytics-Road-Accidents-Exploratory",
    description: "Exploratory data analysis on road accident datasets.",
    language: "Python",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/RoadSafe-Analytics-Road-Accidents-Exploratory",
    updated_at: "2025-12-09",
  },
  {
    name: "Nostromo-Guard-AI-Powered-DeFi-Risk-Optimizer",
    description: "Privacy-first offline smart-contract risk auditor.",
    language: "Python",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/Nostromo-Guard-AI-Powered-DeFi-Risk-Optimizer",
    updated_at: "2025-12-06",
  },
  {
    name: "NGPME_major_project",
    description: "Next-Gen Prosthetic Mobility Enhancer \u2014 video-based gait analysis.",
    language: "Python",
    stars: 0,
    forks: 0,
    html_url: "https://github.com/chavansrikar/NGPME_major_project",
    updated_at: "2025-10-30",
  },
  {
    name: "universal-error-explainer-tool",
    description: "Web-based platform explaining errors across Python, Java, C/C++, JavaScript, SQL and general programming.",
    language: "Python",
    stars: 2,
    forks: 0,
    html_url: "https://github.com/chavansrikar/universal-error-explainer-tool",
    updated_at: "2025-10-08",
  },
  {
    name: "python-fullstack-snippets",
    description: "Reusable Python snippets from full-stack work.",
    language: "Python",
    stars: 2,
    forks: 0,
    html_url: "https://github.com/chavansrikar/python-fullstack-snippets",
    updated_at: "2025-10-08",
  },
  {
    name: "project-on-voice-assistant",
    description: "About omnix \u2014 browser voice assistant built with the Web Speech API.",
    language: "JavaScript",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/project-on-voice-assistant",
    updated_at: "2025-10-08",
  },
  {
    name: "recommendation_system-for-movies",
    description: "Recommender system experiments for movie suggestions.",
    language: "None",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/recommendation_system-for-movies",
    updated_at: "2025-10-06",
  },
  {
    name: "crowd-density-prevention",
    description: "Crowd Density & Stampede Prevention \u2014 Streamlit demo",
    language: "Python",
    stars: 1,
    forks: 0,
    html_url: "https://github.com/chavansrikar/crowd-density-prevention",
    updated_at: "2025-10-06",
  },
]

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'nasa', label: 'NASA' },
  { id: 'piano', label: 'PianoLab' },
  { id: 'builds', label: 'Builds' },
  { id: 'skills', label: 'Skills' },
  { id: 'exploration', label: 'Exploration' },
  { id: 'work', label: 'Work' },
  { id: 'journey', label: 'Journey' },
  { id: 'posts', label: 'Posts' },
  { id: 'github', label: 'GitHub' },
  { id: 'contact', label: 'Contact' },
] as const

export const marqueeItems = [
  'AI-Native Engineering',
  'Agentic Workflows',
  'Python',
  'TypeScript',
  'Rust',
  'WebAssembly',
  'MediaPipe',
  'TensorFlow',
  'Next.js',
  'OpenCV',
  'YOLOv8',
  'Web Audio',
  'Gradio',
  'Streamlit',
  'SQLAlchemy',
  'Node.js',
  'scikit-learn',
  'Sanity',
  'Tailwind',
  'SQLite',
  'Hugging Face',
  'Docker',
  'Embedded Curiosity',
  'Plotly',
  'Pandas',
]
