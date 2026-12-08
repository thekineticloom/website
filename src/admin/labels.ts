import type { Path } from './path'

/** Friendly names + help text shown in the editor. Anything not listed gets an automatic label. */
export const LABELS: Record<string, string> = {
  site: 'Site & contact details',
  hero: 'Home — hero (top of the home page)',
  home: 'Home — sections',
  about: 'About Us page',
  services: 'What We Do page (carousel)',
  work: 'Home — “What we’ve done”',
  gallery: 'Gallery (page + home block)',
  clients: 'Home — “Our clients” logo band',
  process: 'Our Process page',
  testimonials: 'Client reviews',
  cta: '“Ready to work with us?” band',
  contact: 'Contact page',
  footer: 'Footer (“Lets Work Together”)',

  titleTop: 'Small title line',
  titleMain: 'Big title',
  primaryCta: 'Main button',
  secondaryCta: 'Second button',
  primary: 'Main button',
  secondary: 'Second button',
  href: 'Link (e.g. /contact or https://…)',
  web3formsKey: 'Web3Forms access key (optional, emails you each enquiry)',
  clientPortalUrl: 'Client portal link (optional)',
  ogImage: 'Social share image',
  url: 'Live website address',
  instagramHandle: 'Instagram handle',
  instagramUrl: 'Instagram link',
  slideSeconds: 'Seconds per slide',
  cover: 'Cover (card) media',
  clips: 'Clips (short silent loops; add as many as you like)',
  logos: 'Logos (add one to put it in the band)',
  logo: 'Logo image (transparent PNG or WebP)',
  homeLabel: 'Home block label',
  homeButton: 'Home block button',
  moreHeading: 'Bottom heading',
  moreBody: 'Bottom text',
  morePrimary: 'Bottom main button',
  moreSecondary: 'Bottom second button',
  button: 'Button',
  paragraphs: 'Paragraphs',
  bullets: 'Bullet points',
  highlights: 'Highlights',
  details: 'Details',
  pathways: 'Explore links (under the hero)',
  pathwaysHeading: 'Explore heading',
  items: 'Items',
  slides: 'Slides',
  photos: 'Background photos (carousel, 2 s each)',
  steps: 'Stages',
  stats: 'Stats',
  srcWebm: 'WebM version (optional, smaller)',
  srcMobile: 'Phone version (optional)',
  successMessage: 'Message after sending',
  submitLabel: 'Send button text',
}

export const HINTS: Record<string, string> = {
  clips: 'Upload a short (2–5 s) silent loop for each clip. For phones, add a lighter “Phone version”. The first 4 also run in the Gallery block on the home page (first 2 on phones).',
  logos: 'Each logo runs in the band on the home page, separated by dots. Use a transparent PNG or WebP with no border.',
  web3formsKey: 'Free at web3forms.com: enter your email, paste the key here. Messages are always saved in Inbox either way.',
  url: 'Your real domain, e.g. https://thekineticloom.com — used for Google and social previews.',
  clientPortalUrl: 'Leave empty until the client portal exists. When filled in, a “Client login” button shows in the footer.',
  icon: 'Icon shown in the circle for this stage.',
  focus: 'Which part of the picture stays visible when cropped, e.g. "50% 30%" keeps the upper middle.',
  slideSeconds: 'How long each slide shows before moving on (users can also swipe or click).',
}

/** Long-form text gets a multi-line box. */
const LONG = new Set(['body', 'intro', 'summary', 'task', 'solution', 'result', 'quote', 'description', 'subtitle', 'paragraphs', 'message', 'blurb', 'tagline', 'successMessage', 'moreBody'])

export const isLongText = (path: Path) => {
  const lastKey = [...path].reverse().find((p) => typeof p === 'string')
  return typeof lastKey === 'string' && LONG.has(lastKey)
}

export function labelFor(key: string | number) {
  if (typeof key === 'number') return `#${key + 1}`
  if (LABELS[key]) return LABELS[key]
  const s = key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
  return s
}

/** Preview page to show while editing a section. */
export function previewPathFor(path: Path): string {
  const [top] = path
  switch (top) {
    case 'about':
      return '/about'
    case 'services':
      return '/what-we-do'
    case 'gallery':
      return '/gallery'
    case 'process':
      return '/process'
    case 'contact':
      return '/contact'
    default:
      return '/'
  }
}
