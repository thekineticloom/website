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

/** The gallery: looping snippets shown on /gallery, and the first few on the home Gallery block. */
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
  /** Short silent looping clips (portrait 9:16 works best). Add as many as you like. */
  clips: Media[]
  /** Bottom of the gallery page: line + buttons. */
  moreHeading: string
  moreBody: string
  morePrimary: Link
  moreSecondary: Link
}

export interface ClientLogo {
  name: string
  /** Logo on a transparent background (PNG or WebP), no border needed. */
  logo: Media
}

/** Home "Our clients": a looping band of logos separated by dots. */
export interface ClientsContent {
  heading: string
  logos: ClientLogo[]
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
  name: string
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
  clients: ClientsContent
  process: ProcessContent
  testimonials: TestimonialsContent
  cta: CtaContent
  contact: ContactContent
  footer: FooterContent
}
