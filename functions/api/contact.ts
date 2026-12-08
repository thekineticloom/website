import { INBOX_PREFIX, error, hitLimit, json, readLimit, tidy, visitorId, type Env } from '../_lib/util'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)

const PER_VISITOR = 5 // messages one visitor may send...
const WINDOW_MS = 60 * 60_000 // ...per hour
const DAILY_MAX = 200 // messages from everyone combined per day (stops floods filling the Inbox)
const MIN_FILL_MS = 3_000 // a person takes longer than this to fill the form
const MAX_LINKS = 3

/** Public: stores a contact-form message in R2 (read it in /admin → Inbox). */
export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return error(415, 'JSON expected')
  // Only accept posts from this site's own pages
  const origin = request.headers.get('Origin')
  if (origin && origin !== new URL(request.url).origin) return error(403, 'Not allowed')
  const len = Number(request.headers.get('Content-Length') || 0)
  if (len > 20_000) return error(413, 'Message too long')
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return error(400, 'Invalid JSON')
  }
  if (!body || typeof body !== 'object') return error(400, 'Invalid JSON')

  const msg = {
    firstName: clip(body.firstName, 100),
    lastName: clip(body.lastName, 100),
    email: clip(body.email, 200),
    phone: clip(body.phone, 40),
    message: clip(body.message, 5000),
    page: clip(body.page, 300),
    receivedAt: new Date().toISOString(),
    country: (request as Request & { cf?: { country?: string } }).cf?.country ?? '',
  }
  if (!msg.firstName || !EMAIL_RE.test(msg.email) || msg.message.length < 10) return error(422, 'Please fill in all fields')

  // Bot checks. Bots get a normal "thanks" so they don't learn what tripped them; nothing is saved.
  const honeypot = clip(body.website, 200)
  const elapsed = Number(body.elapsed)
  const links = (msg.message.match(/https?:\/\/|www\./gi) || []).length
  if (honeypot || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS || links > MAX_LINKS) return json({ ok: true })

  const id = await visitorId(request, env)
  const [mine, all] = await Promise.all([readLimit(env, 'contact', id), readLimit(env, 'contact', 'all')])
  if (mine.count >= PER_VISITOR) return error(429, 'You have sent a few messages already. Please try again in an hour.')
  if (all.count >= DAILY_MAX) return error(429, 'Our inbox is busy right now.')
  await Promise.all([hitLimit(env, 'contact', id, WINDOW_MS), hitLimit(env, 'contact', 'all', 24 * 60 * 60_000)])

  // Reverse timestamp so newest messages list first
  const key = `${INBOX_PREFIX}${String(9e15 - Date.now()).padStart(16, '0')}-${crypto.randomUUID().slice(0, 8)}.json`
  await env.MEDIA.put(key, JSON.stringify(msg), { httpMetadata: { contentType: 'application/json' } })
  waitUntil(tidy(env).catch(() => {}))
  return json({ ok: true })
}
