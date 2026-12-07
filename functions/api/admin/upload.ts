import { UPLOAD_PREFIX, error, json, publicUrlFor, type Env } from '../../_lib/util'

// Cloudflare's free plan accepts request bodies up to 100 MB; stay safely under it.
const MAX_BYTES = 95 * 1024 * 1024
const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
}

const slugify = (name: string) =>
  name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'file'

/** Upload a photo or video straight into R2. Body: the raw file. Headers: Content-Type, X-File-Name. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase()
  const ext = ALLOWED[type]
  if (!ext) return error(415, `Unsupported file type (${type || 'unknown'}). Use JPG, PNG, WebP, AVIF, MP4 or WebM.`)
  const size = Number(request.headers.get('Content-Length') || 0)
  if (!size) return error(411, 'File size missing')
  if (size > MAX_BYTES) return error(413, 'File is over 95 MB. Compress it first (see the video guide) and try again.')
  if (!request.body) return error(400, 'Empty upload')

  const name = slugify(decodeURIComponent(request.headers.get('X-File-Name') || 'file'))
  const now = new Date()
  const key = `${UPLOAD_PREFIX}${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${name}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  await env.MEDIA.put(key, request.body, {
    httpMetadata: { contentType: type, cacheControl: 'public, max-age=31536000, immutable' },
    customMetadata: { originalName: name },
  })
  return json({ ok: true, key, url: publicUrlFor(env, key), type: type.startsWith('video/') ? 'video' : 'image', size })
}
