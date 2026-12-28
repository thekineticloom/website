/**
 * The whole website's editable content. Everything the /admin editor can change lives in this shape.
 * Defaults come from src/config/site.config.ts + src/data/media.ts; the live, edited version is
 * stored in Cloudflare R2 (content/site.json) and merged over the defaults at runtime.
 */

export type MediaType = 'video' | 'image'

export interface Media {
  type: MediaType
  /** MP4 (H.264) for videos, JPG/WebP/AVIF for images. Absolute URL or site path. */
  src: string
  /** Optional VP9 WebM version of the video (smaller on Chrome/Android/Firefox). */
  srcWebm?: string
  /** Optional lighter/portrait version used on phones (≤ 767px wide). */
  srcMobile?: string
  /** Still image shown instantly before a video starts, and instead of it for reduced-motion / data-saver users. */
  poster?: string
  /** Optional still for phones, matching srcMobile. */
  posterMobile?: string
  /** Describe the picture for screen readers and SEO. */
  alt?: string
  /** Focal point for cropping, CSS object-position, e.g. "50% 30%". */
  focus?: string
}

export interface Link {
  label: string
  href: string
}

export interface SiteSettings {
  name: string
  tagline: string
  /** Used for SEO + social sharing previews. */
  description: string
  /** Your live site URL, e.g. https://thekineticloom.com (used for social sharing tags). */
  url: string
  ogImage: string
  email: string
  phone: string
  /** WhatsApp number with country code, e.g. +91 98765 43210. Empty = WhatsApp buttons become "Contact us". */
  whatsapp: string
  instagramHandle: string
  instagramUrl: string
  /** Optional: free Web3Forms access key so contact-form messages are also emailed to you. */
  web3formsKey: string
  /** Optional: client portal address (e.g. https://portal.thekineticloom.com). A "Client login" button appears in the footer when set. */
  clientPortalUrl: string
}

export interface HeroContent {
  eyebrow: string
  titleTop: string
  titleMain: string
  /** The headline: who the studio helps. This is the page's h1. */
  subtitle: string
  primaryCta: Link
  secondaryCta: Link
  background: Media
}

export interface PathwayCard {
  title: string
  blurb: string
  href: string
  media: Media
}

export interface HomeContent {
  pathwaysHeading: string
  pathways: PathwayCard[]
  /** Backdrop behind the lower half of the home page. */
  background: Media
}

export interface Stat {
  value: string
  label: string
}

export interface AboutContent {
  kicker: string
  heading: string
  paragraphs: string[]
  stats: Stat[]
  background: Media
}

export interface ServiceSlide {
  id: string
  title: string
  kicker: string
  body: string
  bullets: string[]
  /** Optional small line under the bullet points. */
  note?: string
  media: Media
}

export interface ServicesContent {
  kicker: string
  heading: string
  intro: string
  background: Media
  /** Seconds each slide stays on screen before auto-advancing. */
  slideSeconds: number
  slides: ServiceSlide[]
}

/** Home "What we've done": heading, intro and the "View work" button. */
export interface WorkContent {
  heading: string
  intro: string
  button: Link
}

/** One piece in the gallery: a silent preview loop on the tile, and (optionally) the full film with sound. */
export interface GalleryPiece {
  title: string
  category: '' | 'Fitness' | 'Sports' | 'Automotive' | 'Food & drink' | 'Fashion & beauty' | 'Real estate' | 'Events' | 'Business' | 'Other'
  /** Concept work always carries a visible label. */
  kind: '' | 'Client work' | 'Concept work'
  /** One line on what was made. */
  summary: string
  /** Full film with sound (MP4). Empty = the tile is a preview and does not open. */
  film: string
  preview: Media
}

/** The gallery: pieces shown on /gallery; the first looping ones also run in the home Gallery block. */
export interface GalleryContent {
  kicker: string
  heading: string
  intro: string
  /** Backdrop behind the gallery page. */
  background: Media
  /** Label on the home Gallery block. */
  homeLabel: string
  /** Button on the home Gallery block. */
  homeButton: Link
  /** Portrait 9:16 works best. Add as many as you like. */
  clips: GalleryPiece[]
  /** Bottom of the gallery page: line + buttons. */
  moreHeading: string
  moreBody: string
  morePrimary: Link
  moreSecondary: Link
}

export interface CaseStudy {
  /** The type of business, never its name, e.g. "A gym in Bengaluru". */
  business: string
  problem: string
  made: string
  /** Needs a number, e.g. "3x more profile visits". */
  result: string
  /** The time the result covers, e.g. "in 60 days". */
  period: string
  /** Full film with sound (MP4). Optional. */
  film: string
  photo: Media
}

/** Hidden, with its heading and menu link, until one case study is complete. */
export interface CaseStudiesContent {
  heading: string
  items: CaseStudy[]
}

export interface Package {
  name: string
  /** Who it suits. */
  suits: string
  includes: string[]
  button: Link
}

/** Hidden, with its heading and menu link, until one package is complete. Prices are never published. */
export interface PackagesContent {
  heading: string
  intro: string
  items: Package[]
  /** Panel under the plans: the same service in different monthly amounts. Hidden while `options` is empty. */
  reelsOnly: { name: string; body: string; options: Array<{ amount: string; detail: string; reviews: string }>; button: Link }
}

export type ProcessIcon = 'spark' | 'compass' | 'camera' | 'sliders' | 'rocket' | 'chat' | 'film' | 'check'

export interface ProcessStep {
  id: string
  icon: ProcessIcon
  title: string
  summary: string
  details: string[]
}

export interface ProcessContent {
  kicker: string
  heading: string
  intro: string
  background: Media
  steps: ProcessStep[]
}

export interface Testimonial {
  quote: string
  /** Role only, e.g. "Gym owner, Bengaluru". Names are never shown. */
  role: string
  photo: Media
}

export interface TestimonialsContent {
  heading: string
  background: Media
  items: Testimonial[]
}

export interface CtaContent {
  heading: string
  body: string
  primary: Link
  secondary: Link
  background: Media
  /** Background carousel: each photo shows for 2 s, then loops. Empty list = use background. */
  photos?: Media[]
}

export interface ContactContent {
  title: string
  heading: string
  body: string
  afterForm: string
  background: Media
  submitLabel: string
  successMessage: string
}

export interface FooterContent {
  heading: string
  copyright: string
  background: Media
}

export interface SiteContent {
  site: SiteSettings
  hero: HeroContent
  home: HomeContent
  about: AboutContent
  services: ServicesContent
  work: WorkContent
  gallery: GalleryContent
  caseStudies: CaseStudiesContent
  packages: PackagesContent
  process: ProcessContent
  testimonials: TestimonialsContent
  cta: CtaContent
  contact: ContactContent
  footer: FooterContent
}
