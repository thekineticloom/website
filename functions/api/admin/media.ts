import { UPLOAD_PREFIX, error, json, publicUrlFor, type Env } from '../../_lib/util'

/** Media library: list uploads (GET) and delete one (DELETE ?key=...). */
export const onRequestGet: PagesFunction<Env> = async ({ env, request }) => {
  const cursor = new URL(request.url).searchParams.get('cursor') || undefined
  const list = await env.MEDIA.list({ prefix: UPLOAD_PREFIX, limit: 500, cursor, include: ['httpMetadata'] })
  const items = list.objects
    .map((o) => ({
      key: o.key,
      url: publicUrlFor(env, o.key),
      size: o.size,
      uploadedAt: o.uploaded.toISOString(),
      contentType: o.httpMetadata?.contentType || '',
    }))
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  const totalBytes = items.reduce((n, i) => n + i.size, 0)
  return json({ items, totalBytes, cursor: list.truncated ? list.cursor : null })
}

export const onRequestDelete: PagesFunction<Env> = async ({ env, request }) => {
  const key = new URL(request.url).searchParams.get('key') || ''
  if (!key.startsWith(UPLOAD_PREFIX)) return error(400, 'Bad key')
  await env.MEDIA.delete(key)
  return json({ ok: true })
}
