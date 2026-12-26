import type { SiteContent } from '../content/types'
import { completeCaseStudies, completePackages } from './complete'

/**
 * One place that decides each page's Google title, description and breadcrumb.
 * Used in the browser (useSeo) AND on Cloudflare before the page is sent (functions/_middleware.ts),
 * so Google sees the right title for every page even before any JavaScript runs.
 * No browser-only code in here.
 */
export interface PageMeta {
  /** Full <title>. */
  title: string
  description: string
  /** Path with no trailing slash ('/' for home). */
  path: string
  /** Image path or URL for social previews. */
  image?: string
  /** Breadcrumb trail after "Home". */
  crumbs: Array<{ name: string; path: string }>
  /** Visible text of the page, for search engines that don't run JavaScript. */
  heading: string
  text: string[]
  /** false → this address doesn't exist (404). */
  found: boolean
  /** false → keep out of Google. */
  index: boolean
}

const clip = (s: string, n = 158) => {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  const cut = t.slice(0, n - 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—-]$/, '') + '…'
}

const posterOf = (m?: { type: string; src: string; poster?: string }) => (m ? (m.type === 'image' ? m.src : m.poster) : undefined)

export function normalizePath(pathname: string) {
  const p = pathname.replace(/\/+$/, '')
  return p === '' ? '/' : p
}

export function pageMeta(pathname: string, c: SiteContent): PageMeta {
  const path = normalizePath(pathname)
  const brand = c.site.name
  const t = (s: string) => `${s} | ${brand}`
  const base = { path, crumbs: [] as PageMeta['crumbs'], found: true, index: true }

  switch (path) {
    case '/':
      return {
        ...base,
        title: `Fitness, Sports & Automotive Video Production in Bengaluru | ${brand}`,
        description: `${brand} makes films, reels, photos and carousels for fitness, sports and automotive brands in Bengaluru and across India. See our work or get in touch.`,
        heading: c.hero.subtitle,
        text: [
          `${c.hero.titleTop} ${c.hero.titleMain}: ${c.hero.eyebrow}`,
          c.services.intro,
          ...c.services.slides.map((s) => `${s.title}: ${s.body}`),
          `${c.work.heading} ${c.work.intro}`,
          ...completeCaseStudies(c).map((s) => `${s.business}: ${s.problem} ${s.made} ${s.result} ${s.period}`),
        ],
      }
    case '/about':
      return {
        ...base,
        title: t('About Our Bengaluru Fitness, Sports & Auto Film Crew'),
        description: clip(c.about.paragraphs[0] || c.site.description),
        crumbs: [{ name: c.about.kicker, path }],
        heading: c.about.heading,
        text: c.about.paragraphs,
        image: posterOf(c.about.background),
      }
    case '/what-we-do':
      return {
        ...base,
        title: t('Reels, Photos, Posting & Marketing for Fitness, Sports & Auto Brands'),
        description: clip(`${c.services.intro} For fitness, sports and automotive brands in Bengaluru and across India.`),
        crumbs: [{ name: c.services.heading.replace(/\.$/, ''), path }],
        heading: c.services.heading,
        text: [c.services.intro, ...c.services.slides.flatMap((s) => [`${s.title}: ${s.body}`, s.bullets.join(', '), s.note || '']), ...completePackages(c).map((p) => `${p.name}: ${p.suits} ${p.includes.join(', ')}`)].filter(Boolean),
        image: posterOf(c.services.background),
      }
    case '/gallery':
      return {
        ...base,
        title: t('Gallery: Gym, Sports & Automotive Reels'),
        description: clip(`${c.gallery.intro} Fitness, sports and automotive work by ${brand}.`),
        crumbs: [{ name: c.gallery.kicker, path }],
        heading: c.gallery.heading,
        text: [c.gallery.intro, ...c.gallery.clips.map((p) => [p.title, p.category, p.kind, p.summary || p.preview.alt].filter(Boolean).join(', ')).filter(Boolean), `${c.gallery.moreHeading} ${c.gallery.moreBody}`],
        image: posterOf(c.gallery.clips[0]?.preview),
      }
    case '/process':
      return {
        ...base,
        title: t('Our Video Process for Sports, Fitness & Auto Brands'),
        description: clip(c.process.intro),
        crumbs: [{ name: c.process.kicker, path }],
        heading: c.process.heading,
        text: [c.process.intro, ...c.process.steps.map((s) => `${s.title}: ${s.summary}`)],
        image: posterOf(c.process.background),
      }
    case '/contact':
      return {
        ...base,
        title: t('Contact Us About Your Fitness, Sports or Auto Shoot'),
        description: clip(`${c.contact.body} Email ${c.site.email} or message ${c.site.instagramHandle} on Instagram.`),
        crumbs: [{ name: c.contact.title, path }],
        heading: c.contact.heading,
        text: [c.contact.body, `Email: ${c.site.email}`, `Instagram: ${c.site.instagramHandle}`],
      }
    case '/privacy':
      return { ...base, title: t('Privacy Policy'), description: `How ${brand} handles what you send through the contact form.`, crumbs: [{ name: 'Privacy Policy', path }], heading: 'Privacy Policy', text: [] }
    case '/terms':
      return { ...base, title: t('Terms of Use'), description: `The terms for using the ${brand} website.`, crumbs: [{ name: 'Terms of Use', path }], heading: 'Terms of Use', text: [] }
  }

  return { ...base, title: t('Page not found'), description: clip(c.site.description), heading: 'Page not found', text: [], found: false, index: false }
}

/** Which parts of the content show on each page (for the image sitemap). */
const PAGE_SECTIONS: Record<string, Array<keyof SiteContent>> = {
  '/': ['hero', 'home', 'work', 'gallery', 'caseStudies', 'testimonials', 'cta'],
  '/about': ['about', 'cta'],
  '/what-we-do': ['services', 'cta'],
  '/gallery': ['gallery'],
  '/process': ['process', 'cta'],
  '/contact': ['contact'],
}

/**
 * Every picture on a page (photos, and video posters), as absolute addresses, so Google Images finds them.
 * Works from the live content, so anything uploaded in /admin is included automatically.
 */
export function pageImages(path: string, c: SiteContent, base: string): string[] {
  const out = new Set<string>()
  const abs = (u: string) => (/^https?:\/\//.test(u) ? u : u.startsWith('/') ? base + u : '')
  const walk = (v: unknown) => {
    if (!v || typeof v !== 'object') return
    if (Array.isArray(v)) return v.forEach(walk)
    const o = v as Record<string, unknown>
    if (typeof o.type === 'string' && typeof o.src === 'string') {
      const still = o.type === 'image' ? o.src : typeof o.poster === 'string' ? o.poster : ''
      const u = still && abs(still)
      if (u && !/\.gif$/i.test(u)) out.add(u)
      return
    }
    Object.values(o).forEach(walk)
  }
  for (const k of PAGE_SECTIONS[normalizePath(path)] || []) walk(c[k])
  return [...out].slice(0, 1000)
}

/** Addresses listed in the sitemap. */
export function sitemapPaths(_c?: SiteContent) {
  return ['/', '/about', '/what-we-do', '/gallery', '/process', '/contact', '/privacy', '/terms']
}
