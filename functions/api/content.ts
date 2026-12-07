import { CONTENT_KEY, type Env } from '../_lib/util'

/** Public: the live site content published from /admin. {} → the site uses its built-in defaults. */
export const onRequestGet: PagesFunction<Env> = async ({ env, request }) => {
  const obj = await env.MEDIA.get(CONTENT_KEY, { onlyIf: request.headers })
  if (obj === null) return new Response('{}', { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' } })
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    // Always revalidate so edits show up instantly; the ETag makes repeat visits a tiny 304.
    'Cache-Control': 'no-cache',
    ETag: obj.httpEtag,
  })
  if (!('body' in obj)) return new Response(null, { status: 304, headers })
  return new Response(obj.body, { headers })
}
