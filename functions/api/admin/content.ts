import { CONTENT_KEY, HISTORY_PREFIX, error, json, type Env } from '../../_lib/util'

const MAX_BYTES = 1_000_000
const KEEP_VERSIONS = 50

/** GET current published content (or {} if nothing published yet). */
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const obj = await env.MEDIA.get(CONTENT_KEY)
  if (!obj) return json({ content: null, updatedAt: null })
  return json({ content: await obj.json(), updatedAt: obj.uploaded.toISOString() })
}

/** PUT = publish. Saves the content live + keeps a timestamped copy so you can roll back. */
export const onRequestPut: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const text = await request.text()
  if (text.length > MAX_BYTES) return error(413, 'Content is too large')
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return error(400, 'Invalid JSON')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) || !('site' in data)) return error(422, 'That does not look like site content')

  const body = JSON.stringify(data)
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  await Promise.all([
    env.MEDIA.put(CONTENT_KEY, body, { httpMetadata: { contentType: 'application/json' } }),
    env.MEDIA.put(`${HISTORY_PREFIX}${stamp}.json`, body, { httpMetadata: { contentType: 'application/json' } }),
  ])

  // Trim old versions in the background
  waitUntil(
    (async () => {
      const list = await env.MEDIA.list({ prefix: HISTORY_PREFIX, limit: 1000 })
      const keys = list.objects.map((o) => o.key).sort()
      const extra = keys.slice(0, Math.max(0, keys.length - KEEP_VERSIONS))
      if (extra.length) await env.MEDIA.delete(extra)
    })(),
  )
  return json({ ok: true, publishedAt: new Date().toISOString() })
}
