import { sitemapPaths } from '../src/lib/pageMeta'
import { liveContent } from './_middleware'
import type { Env } from './_lib/util'

/** Always-current sitemap of the public pages (old /industries addresses redirect to /gallery, so they are not listed). */
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const c = await liveContent(env)
  const base = c.site.url.replace(/\/$/, '')
  const urls = sitemapPaths(c)
    .map((p) => `  <url><loc>${base}${p === '/' ? '/' : p.split('/').map(encodeURIComponent).join('/')}</loc></url>`)
    .join('\n')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
