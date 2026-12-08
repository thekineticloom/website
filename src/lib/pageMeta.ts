import type { SiteContent } from '../content/types'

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
        title: `${brand} | Video Production & Photography in Bengaluru`,
        description: `${brand} is a Bengaluru video production and photography studio: reels, brand films, photos and carousels for fitness, small businesses and motorsport, across India.`,
        heading: `${c.hero.titleTop} ${c.hero.titleMain}`,
        text: [c.hero.eyebrow, c.hero.subtitle, ...c.services.slides.map((s) => `${s.title}: ${s.body}`), ...c.industries.items.map((i) => `${i.title}: ${i.tagline}`)],
      }
    case '/about':
      return {
        ...base,
        title: t('About Us: Bengaluru Video & Photo Studio'),
        description: clip(c.about.paragraphs[0] || c.site.description),
        crumbs: [{ name: c.about.kicker, path }],
        heading: c.about.heading,
        text: c.about.paragraphs,
        image: posterOf(c.about.background),
      }
    case '/what-we-do':
      return {
        ...base,
        title: t(c.services.slides.map((s) => s.title).join(', ').replace(/, ([^,]*)$/, ' & $1')),
        description: clip(`${c.services.intro} ${c.services.slides.map((s) => s.title).join(', ')}.`),
        crumbs: [{ name: c.services.heading.replace(/\.$/, ''), path }],
        heading: c.services.heading,
        text: [c.services.intro, ...c.services.slides.flatMap((s) => [`${s.title}: ${s.body}`, s.bullets.join(', ')])],
        image: posterOf(c.services.background),
      }
    case '/industries':
      return {
        ...base,
        title: t(`Industries: ${c.industries.items.map((i) => i.title).join(', ')}`),
        description: clip(c.industries.intro),
        crumbs: [{ name: c.industries.kicker, path }],
        heading: c.industries.heading,
        text: [c.industries.intro, ...c.industries.items.map((i) => `${i.title}: ${i.tagline} ${i.intro}`)],
      }
    case '/process':
      return {
        ...base,
        title: t('Our Video Production Process'),
        description: clip(c.process.intro),
        crumbs: [{ name: c.process.kicker, path }],
        heading: c.process.heading,
        text: [c.process.intro, ...c.process.steps.map((s) => `${s.title}: ${s.summary}`)],
        image: posterOf(c.process.background),
      }
    case '/contact':
      return {
        ...base,
        title: t('Contact Us for a Video or Photo Quote'),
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

  const m = path.match(/^\/industries\/([^/]+)$/)
  const ind = m && c.industries.items.find((i) => i.slug === decodeURIComponent(m[1]))
  if (ind) {
    return {
      ...base,
      title: t(`${ind.title} Videography & Photography in Bengaluru`),
      description: clip(`${ind.tagline} ${ind.intro}`),
      crumbs: [
        { name: c.industries.kicker, path: '/industries' },
        { name: ind.title, path },
      ],
      heading: ind.title,
      text: [ind.tagline, ind.intro, ind.highlights.join(', ')],
      image: posterOf(ind.cover),
    }
  }

  return { ...base, title: t('Page not found'), description: clip(c.site.description), heading: 'Page not found', text: [], found: false, index: false }
}

/** Addresses listed in the sitemap. */
export function sitemapPaths(c: SiteContent) {
  return ['/', '/about', '/what-we-do', '/industries', ...c.industries.items.map((i) => `/industries/${i.slug}`), '/process', '/contact', '/privacy', '/terms']
}
