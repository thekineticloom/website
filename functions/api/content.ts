import { siteConfig } from '../../src/config/site.config'
import { mergeContent, upgradeContent } from '../../src/content/merge'
import { CONTENT_KEY, type Env } from '../_lib/util'

/** Changes when the built-in defaults change, so a new release is never hidden by a browser's saved copy. */
const DEFAULTS_TAG = [...JSON.stringify(siteConfig)].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) | 0, 7) >>> 0
/** Raise this when the upgrade rules in src/content/merge.ts change. */
const RULES = 10

/**
 * Public: the live site content published from /admin. {} → the site uses its built-in defaults.
 * Old published defaults are upgraded here too, so retired text and files are not readable in this answer.
 */
export const onRequestGet: PagesFunction<Env> = async ({ env, request }) => {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' }
  const obj = await env.MEDIA.get(CONTENT_KEY)
  if (obj === null) return new Response('{}', { headers })
  // Always revalidate so edits show up instantly; the ETag makes repeat visits a tiny 304.
  const tag = `${obj.etag}-${DEFAULTS_TAG.toString(36)}-${RULES}`
  const withTag = { ...headers, ETag: `W/"${tag}"` }
  if ((request.headers.get('If-None-Match') || '').includes(`"${tag}"`)) return new Response(null, { status: 304, headers: withTag })
  return new Response(JSON.stringify(upgradeContent(mergeContent(siteConfig, await obj.json()), siteConfig)), { headers: withTag })
}
