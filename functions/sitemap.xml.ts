import { pageImages, sitemapPaths } from '../src/lib/pageMeta'
import { liveContentInfo } from './_middleware'
import type { Env } from './_lib/util'

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]!)

/**
 * Always-current sitemap of the public pages, built from the live content:
 *  - every page with the date the site was last published from /admin,
 *  - every photo (and video poster) on each page, so new uploads reach Google Images automatically.
 * Old /industries addresses redirect to /gallery, so they are not listed.
 */
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { content: c, updatedAt } = await liveContentInfo(env)
  const base = c.site.url.replace(/\/$/, '')
  const lastmod = updatedAt ? `<lastmod>${updatedAt.toISOString().slice(0, 10)}</lastmod>` : ''
  const urls = sitemapPaths(c)
    .map((p) => {
      const loc = `${base}${p === '/' ? '/' : p.split('/').map(encodeURIComponent).join('/')}`
      const imgs = pageImages(p, c, base)
        .map((u) => `<image:image><image:loc>${esc(u)}</image:loc></image:image>`)
        .join('')
      return `  <url><loc>${esc(loc)}</loc>${lastmod}${imgs}</url>`
    })
    .join('\n')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } },
  )
}
