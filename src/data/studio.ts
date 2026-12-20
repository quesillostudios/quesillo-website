export type ProjectCategory = 'game' | 'tool' | 'workshop';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  typeLabel: string;
  techStack: string[];
  description: string;
  ctaLabel: string;
  url: string;
  image: string;
  imageAlt: string;
}

export interface DevlogEntry {
  id: string;
  date: string;
  tag: string;
  title: string;
  summary: string;
  url: string;
}

export const STUDIO = {
  name: 'Quesillo Studios',
  eyebrow: 'ART & DEVELOPMENT · VENEZUELA',
  headline: 'We Learn, Teach, and Produce Videogames',
  verbatimMission: 'We are a studio that point to learn, teach and produce videogames!',
  summary:
    'An independent Venezuelan studio crafting original games, open-source modding tools, and hands-on Unity workshops for the next generation of creators.',
  location: 'Venezuela (Remote-First)',
  focus: 'Games, Tools & Workshops',
  email: 'hola@quesillostudios.com',
  twitterHandle: '@quesilloteam',
  links: {
    github: 'https://github.com/quesillostudios',
    twitter: 'https://x.com/quesilloteam',
    discord: 'https://discord.gg/quesillostudios',
    email: 'mailto:hola@quesillostudios.com',
    pressKitLogo: '/press-kit/quesillo-studios-logo.svg',
    pressKitFactSheet: '/press-kit/quesillo-studios-press-kit.txt',
  },
  copyright: '© 2026 Quesillo Studios',
} as const;

export const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'game', label: 'Games' },
  { id: 'tool', label: 'Tools' },
  { id: 'workshop', label: 'Workshops' },
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'punch-ball-street',
    title: 'Punch Ball Street',
    category: 'game',
    typeLabel: 'Game · Mobile',
    techStack: ['Unity', 'C#', 'Mobile'],
    description:
      'Fast-paced arcade street sports brawler built for mobile touch controls.',
    ctaLabel: 'View Project',
    url: 'https://github.com/quesillostudios/punchballstreet-website',
    image: '/images/projects/punch-ball-street.svg',
    imageAlt:
      'Stylized arcade street sports illustration for Punch Ball Street with cobalt blue court lines and warm gold arena lighting.',
  },
  {
    id: 'quesillo-quest',
    title: 'Quesillo Quest',
    category: 'game',
    typeLabel: 'Game · Unity',
    techStack: ['Unity', 'C#'],
    description:
      'Charming 3D platformer adventure exploring folklore-inspired worlds.',
    ctaLabel: 'View Project',
    url: 'https://github.com/quesillostudios/quesilloquest',
    image: '/images/projects/quesillo-quest.svg',
    imageAlt:
      'Atmospheric adventure scene for Quesillo Quest featuring glowing cobalt runes and warm amber lantern light over stylized ruins.',
  },
  {
    id: 'corozo-toolkit',
    title: 'Corozo Toolkit',
    category: 'tool',
    typeLabel: 'Tool · Modding Toolkit',
    techStack: ['Unity', 'C#'],
    description:
      'Modular asset pipeline and scripting suite for community game modding.',
    ctaLabel: 'Explore Repo',
    url: 'https://github.com/quesillostudios/corozo-toolkit',
    image: '/images/projects/corozo-toolkit.svg',
    imageAlt:
      'Dark-mode modding toolkit diagram for Corozo Toolkit showing modular node graphs and asset pipeline connections in cobalt blue.',
  },
  {
    id: 'ggj-2021',
    title: 'Global Game Jam 2021',
    category: 'game',
    typeLabel: 'Game · Unity/C#',
    techStack: ['Unity', 'C#'],
    description:
      '48-hour experimental puzzle prototype built around lost-and-found mechanics.',
    ctaLabel: 'View Prototype',
    url: 'https://github.com/quesillostudios/ggj-2021-submit',
    image: '/images/projects/ggj-2021.svg',
    imageAlt:
      'Minimalist puzzle game artwork for Global Game Jam 2021 with glowing geometric artifacts floating in deep midnight navy space.',
  },
  {
    id: 'bootcamp-unity',
    title: 'Bootcamp Unity',
    category: 'workshop',
    typeLabel: 'Workshop · C#',
    techStack: ['Unity', 'C#'],
    description:
      'Intensive hands-on curriculum teaching C# architecture and gameplay systems.',
    ctaLabel: 'View Curriculum',
    url: 'https://github.com/quesillostudios/bootcamp-unity',
    image: '/images/projects/bootcamp-unity.svg',
    imageAlt:
      'Structured isometric code and game controller blueprint graphic representing Bootcamp Unity C# curriculum.',
  },
  {
    id: 'quesillo-workshop',
    title: 'Quesillo Workshop',
    category: 'workshop',
    typeLabel: 'Workshop · ShaderLab',
    techStack: ['ShaderLab', 'Unity'],
    description:
      'Deep-dive sessions on custom ShaderLab materials and stylized rendering.',
    ctaLabel: 'Access Materials',
    url: 'https://github.com/quesillostudios/quesilloworkshop',
    image: '/images/projects/quesillo-workshop.svg',
    imageAlt:
      'Abstract real-time shader wave visualization in iridescent cobalt blue and warm gold for Quesillo Workshop ShaderLab sessions.',
  },
];

export const DEVLOGS: DevlogEntry[] = [
  {
    id: 'corozo-toolkit-update',
    date: 'MARCH 14, 2026',
    tag: 'DEVLOG',
    title: 'Corozo Toolkit: Modular Unity Modding Workflow',
    summary:
      'Sharing our open-source asset pipeline and scripting architecture for creators building custom Unity mods.',
    url: 'https://github.com/quesillostudios/corozo-toolkit',
  },
  {
    id: 'bootcamp-unity-cohort',
    date: 'FEBRUARY 02, 2026',
    tag: 'WORKSHOP',
    title: 'Bootcamp Unity & ShaderLab Open Curriculum',
    summary:
      'Hands-on C# gameplay programming exercises, version control workflows, and ShaderLab rendering materials published on GitHub.',
    url: 'https://github.com/quesillostudios/bootcamp-unity',
  },
  {
    id: 'punch-ball-street-portal',
    date: 'JANUARY 18, 2026',
    tag: 'GAMES',
    title: 'Punch Ball Street & Quesillo Quest Catalog Showcase',
    summary:
      'Bringing together our mobile arcade sports brawler, 3D adventure prototype, and Global Game Jam 2021 entry in one studio portal.',
    url: 'https://github.com/quesillostudios/punchballstreet-website',
  },
];
