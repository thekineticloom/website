import { HISTORY_PREFIX, error, json, type Env } from '../../_lib/util'

/** GET ?key=... returns one saved version; without key lists versions (newest first). */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const key = new URL(request.url).searchParams.get('key')
  if (key) {
    if (!key.startsWith(HISTORY_PREFIX)) return error(400, 'Bad key')
    const obj = await env.MEDIA.get(key)
    if (!obj) return error(404, 'Version not found')
    return json({ content: await obj.json() })
  }
  const list = await env.MEDIA.list({ prefix: HISTORY_PREFIX, limit: 1000 })
  const versions = list.objects
    .map((o) => ({ key: o.key, size: o.size, savedAt: o.uploaded.toISOString() }))
    .sort((a, b) => b.key.localeCompare(a.key))
  return json({ versions })
}
