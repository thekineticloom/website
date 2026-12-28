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
  caseStudies: 'Case studies (hidden until one is complete)',
  packages: 'Packages (hidden until one is complete)',
  process: 'Our Process page',
  testimonials: 'Client reviews',
  cta: '“When should we film first?” band',
  contact: 'Contact page',
  footer: 'Footer (“Let’s Work Together”)',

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
  subtitle: 'Headline (who you help)',
  whatsapp: 'WhatsApp number (with country code)',
  clips: 'Pieces (add as many as you like)',
  preview: 'Preview (silent loop or photo)',
  film: 'Full film, with sound',
  kind: 'Type',
  summary: 'Short description',
  note: 'Small note (optional)',
  business: 'Type of business (no name)',
  made: 'What we made',
  result: 'Result (needs a number)',
  period: 'Over what time',
  suits: 'Who it suits',
  includes: 'What is included',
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
  reelsOnly: 'Reels only (panel under the plans)',
  options: 'Monthly amounts',
  photos: 'Background photos (cross-fade, 5 s each)',
  steps: 'Stages',
  stats: 'Stats',
  srcWebm: 'WebM version (optional, smaller)',
  srcMobile: 'Phone version (optional)',
  successMessage: 'Message after sending',
  submitLabel: 'Send button text',
}

export const HINTS: Record<string, string> = {
  clips: 'Each piece needs a preview: a short (2–5 s) silent loop or a photo. Add the full film and the tile opens a player. The first 4 loops also run on the home page (first 2 on phones). Do not use client names.',
  whatsapp: 'For example +91 98765 43210. While this is empty, WhatsApp buttons say “Contact us” and open the contact page.',
  href: 'Type whatsapp to make this a WhatsApp button.',
  primaryCta: 'Clear the label to hide this button.',
  secondaryCta: 'Clear the label to hide this button.',
  business: 'For example “A gym in Bengaluru”. Never the client’s name.',
  result: 'For example “3x more profile visits”. Only real numbers.',
  period: 'For example “in 60 days”.',
  role: 'For example “Gym owner, Bengaluru”. Names are not shown.',
  suits: 'Do not add prices anywhere in packages.',
  web3formsKey: 'Free at web3forms.com: enter your email, paste the key here. Messages are always saved in Inbox either way.',
  url: 'Your real domain, e.g. https://thekineticloom.com — used for Google and social previews.',
  clientPortalUrl: 'Leave empty until the client portal exists. When filled in, a “Client login” button shows in the footer.',
  icon: 'Icon shown in the circle for this stage.',
  focus: 'Which part of the picture stays visible when cropped, e.g. "50% 30%" keeps the upper middle.',
  slideSeconds: 'How long each slide shows before moving on (it stops once a visitor taps, swipes or picks a service).',
}

/** Long-form text gets a multi-line box. */
const LONG = new Set(['body', 'intro', 'summary', 'task', 'solution', 'result', 'quote', 'description', 'subtitle', 'paragraphs', 'message', 'blurb', 'tagline', 'successMessage', 'moreBody', 'problem', 'made'])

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
    case 'packages':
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
