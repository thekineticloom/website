import { INBOX_PREFIX, error, json, tidy, type Env } from '../../_lib/util'

/** Contact-form messages: list (GET) and delete (DELETE ?key=...). */
export const onRequestGet: PagesFunction<Env> = async ({ env, waitUntil }) => {
  waitUntil(tidy(env).catch(() => {}))
  const list = await env.MEDIA.list({ prefix: INBOX_PREFIX, limit: 100 })
  const messages = await Promise.all(
    list.objects.map(async (o) => {
      const obj = await env.MEDIA.get(o.key)
      return { key: o.key, ...((obj ? await obj.json() : {}) as Record<string, string>) }
    }),
  )
  return json({ messages })
}

export const onRequestDelete: PagesFunction<Env> = async ({ env, request }) => {
  const key = new URL(request.url).searchParams.get('key') || ''
  if (!key.startsWith(INBOX_PREFIX) || key.includes('..')) return error(400, 'Bad key')
  await env.MEDIA.delete(key)
  return json({ ok: true })
}
