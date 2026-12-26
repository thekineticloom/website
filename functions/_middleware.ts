/**
 * Search-engine helper that runs on Cloudflare before each page is sent.
 *  1. www.thekineticloom.com → thekineticloom.com (one address for Google, no duplicates).
 *  2. Puts each page's own title, description, canonical link and breadcrumb into the HTML,
 *     plus a hidden text copy of the page for crawlers that don't run JavaScript.
 *     (The app replaces that copy the moment it starts, so visitors see no difference.)
 *  3. Unknown addresses answer "404 Not Found" so Google doesn't index them.
 *  4. Test copies on *.pages.dev are marked noindex.
 * Any error here falls back to the normal page, so it can never take the site down.
 */
import { siteConfig } from '../src/config/site.config'
import { mergeContent, upgradeContent } from '../src/content/merge'
import { pageMeta, type PageMeta } from '../src/lib/pageMeta'
import type { SiteContent } from '../src/content/types'
import { CONTENT_KEY, type Env } from './_lib/util'

const SKIP = /^\/(api|cdn|admin|assets|media)(\/|$)|\.[a-z0-9]+$/i

let cache: { at: number; content: SiteContent; updatedAt?: Date } | null = null
export async function liveContent(env: Env): Promise<SiteContent> {
  return (await liveContentInfo(env)).content
}
/** Live content plus when it was last published (for the sitemap's "last changed" dates). */
export async function liveContentInfo(env: Env): Promise<{ content: SiteContent; updatedAt?: Date }> {
  if (cache && Date.now() - cache.at < 60_000) return cache
  let content = siteConfig
  let updatedAt: Date | undefined
  try {
    const obj = await env.MEDIA.get(CONTENT_KEY)
    if (obj) {
      content = upgradeContent(mergeContent(siteConfig, await obj.json()), siteConfig)
      updatedAt = obj.uploaded
    }
  } catch {
    /* use defaults */
  }
  cache = { at: Date.now(), content, updatedAt }
  return cache
}

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)
const ld = (data: unknown) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

function structuredData(meta: PageMeta, c: SiteContent, base: string) {
  const out: unknown[] = []
  if (meta.path === '/') {
    out.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: c.site.name, alternateName: ['TKL', 'Kinetic Loom'], url: `${base}/` })
    // Service-area business: no street address shown (no public studio), based in Bengaluru, works across India.
    out.push({
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      '@id': `${base}/#business`,
      name: c.site.name,
      alternateName: 'TKL',
      url: `${base}/`,
      logo: `${base}/apple-touch-icon.png`,
      image: base + c.site.ogImage,
      description: c.site.description,
      email: c.site.email,
      address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
      areaServed: [{ '@type': 'City', name: 'Bengaluru' }, { '@type': 'Country', name: 'India' }],
      knowsAbout: ['Video production', 'Videography', 'Photography', 'Instagram Reels', 'Social media content', 'Video editing', 'Content management', 'Marketing strategy', 'Fitness video production', 'Sports video production', 'Automotive video production'],
      sameAs: [c.site.instagramUrl],
    })
  }
  if (meta.crumbs.length) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: 'Home', path: '/' }, ...meta.crumbs].map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: base + b.path })),
    })
  }
  return out.map(ld).join('')
}

function snapshot(meta: PageMeta, c: SiteContent) {
  const links: Array<[string, string]> = [
    ['/', 'Home'],
    ['/about', 'About us'],
    ['/what-we-do', 'What we do'],
    ['/gallery', 'Gallery'],
    ['/process', 'Our process'],
    ['/contact', 'Contact'],
  ]
  return (
    '<div id="seo-snapshot" style="position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">' +
    `<h1>${esc(meta.heading)}</h1>` +
    meta.text.map((p) => `<p>${esc(p)}</p>`).join('') +
    `<nav>${links.map(([h, l]) => `<a href="${h}">${esc(l)}</a>`).join(' ')}</nav>` +
    `<p><a href="mailto:${esc(c.site.email)}">${esc(c.site.email)}</a> <a href="${esc(c.site.instagramUrl)}">Instagram ${esc(c.site.instagramHandle)}</a></p>` +
    '</div>'
  )
}

const seo: PagesFunction<Env> = async ({ request, env, next }) => {
  const url = new URL(request.url)

  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4)
    return Response.redirect(url.toString(), 301)
  }

  // The Industries pages were replaced by the Gallery: send old links (and Google) there for good.
  if (/^\/industries(\/|$)/i.test(url.pathname)) {
    return Response.redirect(`${url.origin}/gallery`, 301)
  }

  if ((request.method !== 'GET' && request.method !== 'HEAD') || SKIP.test(url.pathname)) return next()

  const res = await next()
  try {
    if (!(res.headers.get('Content-Type') || '').includes('text/html')) return res
    const c = await liveContent(env)
    const meta = pageMeta(url.pathname, c)
    const base = c.site.url.replace(/\/$/, '')
    const canonical = base + (meta.path === '/' ? '/' : meta.path)
    const img = meta.image || c.site.ogImage
    const absImg = img.startsWith('http') ? img : base + img
    const setContent = (v: string) => ({ element: (el: Element) => void el.setAttribute('content', v) })

    const rewritten = new HTMLRewriter()
      .on('title', { element: (el) => void el.setInnerContent(meta.title) })
      .on('meta[name="description"]', setContent(meta.description))
      .on('meta[property="og:title"], meta[name="twitter:title"]', setContent(meta.title))
      .on('meta[property="og:description"], meta[name="twitter:description"]', setContent(meta.description))
      .on('meta[property="og:image"], meta[name="twitter:image"]', setContent(absImg))
      .on('meta[property="og:url"]', setContent(canonical))
      .on('link[rel="canonical"]', { element: (el) => void el.setAttribute('href', canonical) })
      .on('head', {
        element: (el) =>
          void el.append(`<meta name="robots" content="${meta.index ? 'index, follow, max-image-preview:large' : 'noindex'}" />${structuredData(meta, c, base)}`, { html: true }),
      })
      .on('#root', { element: (el) => void el.setInnerContent(snapshot(meta, c), { html: true }) })
      .transform(res)

    const out = new Response(rewritten.body, { status: meta.found ? res.status : 404, headers: rewritten.headers })
    // Test copies on *.pages.dev stay out of Google; only thekineticloom.com is indexed.
    if (url.hostname.endsWith('.pages.dev')) out.headers.set('X-Robots-Tag', 'noindex')
    return out
  } catch {
    return res
  }
}

/**
 * Security headers for every response that runs through Functions (API answers, sitemap, pages).
 * public/_headers only covers plain files, so this fills the gap. Values already set are kept.
 */
const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const res = await seo(ctx)
  try {
    const out = new Response(res.body, res)
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v)
    // Only this site's own pages may read its data (no open cross-site access)
    out.headers.delete('Access-Control-Allow-Origin')
    const type = out.headers.get('Content-Type') || ''
    if (!out.headers.has('Content-Security-Policy') && !type.includes('text/html')) {
      out.headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
    }
    return out
  } catch {
    return res
  }
}
