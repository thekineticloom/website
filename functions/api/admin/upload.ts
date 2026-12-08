import { UPLOAD_PREFIX, error, json, publicUrlFor, type Env } from '../../_lib/util'

// Cloudflare's free plan accepts request bodies up to 100 MB; stay safely under it.
const MAX_BYTES = 95 * 1024 * 1024
const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
}
// SVG is not accepted: an SVG file can carry hidden scripts.

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to))

/** Checks the file's first bytes really match its claimed type (stops a disguised file slipping in). */
function looksLike(type: string, b: Uint8Array) {
  if (b.length < 12) return false
  switch (type) {
    case 'image/jpeg':
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff
    case 'image/png':
      return b[0] === 0x89 && ascii(b, 1, 4) === 'PNG'
    case 'image/gif':
      return ascii(b, 0, 4) === 'GIF8'
    case 'image/webp':
      return ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP'
    case 'image/avif':
      return ascii(b, 4, 8) === 'ftyp' && /^avi[fs]$/.test(ascii(b, 8, 12))
    case 'video/mp4':
      return ascii(b, 4, 8) === 'ftyp'
    case 'video/quicktime':
      return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip', 'pnot'].includes(ascii(b, 4, 8))
    case 'video/webm':
      return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3
    default:
      return false
  }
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
  if (!ext) return error(415, `Unsupported file type (${type || 'unknown'}). Use JPG, PNG, WebP, AVIF, GIF, MP4, MOV or WebM.`)
  const size = Number(request.headers.get('Content-Length') || 0)
  if (!size) return error(411, 'File size missing')
  if (size > MAX_BYTES) return error(413, 'File is over 95 MB. Compress it first (see the video guide) and try again.')
  if (!request.body) return error(400, 'Empty upload')

  // Read the first bytes to check the file type, then stream the whole file on to storage.
  const reader = request.body.getReader()
  const head: Uint8Array[] = []
  let headLen = 0
  while (headLen < 16) {
    const { done, value } = await reader.read()
    if (done) break
    head.push(value)
    headLen += value.length
  }
  const first = new Uint8Array(headLen)
  head.reduce((at, c) => (first.set(c, at), at + c.length), 0)
  if (!looksLike(type, first)) {
    reader.cancel().catch(() => {})
    return error(415, 'That file does not look like a real photo or video. Please export it again and retry.')
  }

  let rawName = 'file'
  try {
    rawName = decodeURIComponent(request.headers.get('X-File-Name') || 'file')
  } catch {
    /* keep default */
  }
  const name = slugify(rawName)
  const now = new Date()
  const key = `${UPLOAD_PREFIX}${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${name}-${crypto.randomUUID().slice(0, 8)}.${ext}`

  const { readable, writable } = new FixedLengthStream(size)
  const pump = (async () => {
    const w = writable.getWriter()
    try {
      for (const c of head) await w.write(c)
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        await w.write(value)
      }
      await w.close()
    } catch (e) {
      await w.abort(e).catch(() => {})
    }
  })()

  await Promise.all([
    env.MEDIA.put(key, readable, {
      httpMetadata: { contentType: type, cacheControl: 'public, max-age=31536000, immutable' },
      customMetadata: { originalName: name },
    }),
    pump,
  ])
  return json({ ok: true, key, url: publicUrlFor(env, key), type: type.startsWith('video/') ? 'video' : 'image', size })
}
