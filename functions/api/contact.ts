import { INBOX_PREFIX, error, json, type Env } from '../_lib/util'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)

/** Public: stores a contact-form message in R2 (read it in /admin → Inbox). */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return error(415, 'JSON expected')
  const len = Number(request.headers.get('Content-Length') || 0)
  if (len > 20_000) return error(413, 'Message too long')
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return error(400, 'Invalid JSON')
  }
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
  // Reverse timestamp so newest messages list first
  const key = `${INBOX_PREFIX}${String(9e15 - Date.now()).padStart(16, '0')}-${crypto.randomUUID().slice(0, 8)}.json`
  await env.MEDIA.put(key, JSON.stringify(msg), { httpMetadata: { contentType: 'application/json' } })
  return json({ ok: true })
}
