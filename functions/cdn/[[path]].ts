import type { Env } from '../_lib/util'

/**
 * Hotlink guard: other websites may not embed our uploaded photos/videos. A request with no Referer
 * (Google's crawlers, link previews, someone opening the URL directly) is still allowed, so SEO is unaffected.
 */
function hotlinked(request: Request): boolean {
  const ref = request.headers.get('Referer')
  if (!ref) return false
  try {
    const host = new URL(ref).hostname
    return !(
      host === 'thekineticloom.com' ||
      host.endsWith('.thekineticloom.com') ||
      host === 'tkl-website.pages.dev' ||
      host.endsWith('.tkl-website.pages.dev') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    )
  } catch {
    return false
  }
}

/**
 * Serves uploaded media from R2 at /cdn/uploads/... with HTTP Range support (needed for video
 * seeking + iOS Safari playback) and long-lived caching. Once you connect a custom domain to the
 * bucket (MEDIA_PUBLIC_BASE), new uploads are served from there directly instead.
 */
export const onRequestGet: PagesFunction<Env> = async ({ request, env, params, waitUntil }) => {
  const key = (Array.isArray(params.path) ? params.path : [params.path]).join('/')
  if (!key.startsWith('uploads/') || key.includes('..')) return new Response('Not found', { status: 404 })
  if (hotlinked(request)) return new Response('Hotlinking not allowed', { status: 403 })

  const cache = caches.default
  const rangeHeader = request.headers.get('Range')
  if (!rangeHeader) {
    const hit = await cache.match(request)
    if (hit) return hit
  }

  const obj = await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers })
  if (obj === null) return new Response('Not found', { status: 404 })

  const headers = new Headers()
  obj.writeHttpMetadata(headers)
  headers.set('ETag', obj.httpEtag)
  headers.set('Accept-Ranges', 'bytes')
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  // Uploaded files are only ever shown as pictures/videos: never let one run code.
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Content-Security-Policy', "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox")

  if (!('body' in obj)) return new Response(null, { status: 304, headers })

  if (rangeHeader && obj.range) {
    const r = obj.range as { offset?: number; length?: number; suffix?: number }
    const offset = r.suffix !== undefined ? obj.size - r.suffix : (r.offset ?? 0)
    const length = r.suffix !== undefined ? r.suffix : (r.length ?? obj.size - offset)
    headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${obj.size}`)
    headers.set('Content-Length', String(length))
    return new Response(obj.body, { status: 206, headers })
  }

  headers.set('Content-Length', String(obj.size))
  const res = new Response(obj.body, { headers })
  if (obj.size < 25 * 1024 * 1024) waitUntil(cache.put(request, res.clone()))
  return res
}
