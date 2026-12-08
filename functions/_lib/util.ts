export interface Env {
  MEDIA: R2Bucket
  ADMIN_PASSWORD?: string
  SESSION_SECRET?: string
  MEDIA_PUBLIC_BASE?: string
}

export const CONTENT_KEY = 'content/site.json'
export const HISTORY_PREFIX = 'content/history/'
export const UPLOAD_PREFIX = 'uploads/'
export const INBOX_PREFIX = 'inbox/'
const COOKIE = 'tkl_admin'
const SESSION_DAYS = 7

export const json = (data: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(init.headers || {}) },
  })

export const error = (status: number, message: string) => json({ error: message }, { status })

const enc = new TextEncoder()
const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)))
}

/** Constant-time string comparison (compares HMACs so lengths never leak). */
export async function safeEqual(a: string, b: string) {
  const k = 'tkl-compare'
  const [x, y] = await Promise.all([hmac(k, a), hmac(k, b)])
  let diff = x.length ^ y.length
  for (let i = 0; i < Math.min(x.length, y.length); i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i)
  return diff === 0
}

/**
 * Signing key for admin logins. It includes the password, so changing ADMIN_PASSWORD
 * (or SESSION_SECRET) instantly logs out every device that was signed in.
 */
function secret(env: Env) {
  if (!env.ADMIN_PASSWORD) throw new Error('ADMIN_PASSWORD is not configured')
  return `${env.SESSION_SECRET || ''}|${env.ADMIN_PASSWORD}`
}

export async function createSessionCookie(env: Env, secure: boolean) {
  const exp = Date.now() + SESSION_DAYS * 864e5
  const payload = String(exp)
  const sig = await hmac(secret(env), payload)
  return `${COOKIE}=${payload}.${sig}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${secure ? '; Secure' : ''}`
}

export const clearSessionCookie = (secure: boolean) => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`

export async function isAuthed(request: Request, env: Env) {
  if (!env.ADMIN_PASSWORD) return false
  const cookie = request.headers.get('Cookie') || ''
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))
  if (!m) return false
  const [payload, sig] = m[1].split('.')
  if (!payload || !sig || Number(payload) < Date.now()) return false
  return safeEqual(sig, await hmac(secret(env), payload))
}

export const isSecure = (request: Request) => new URL(request.url).protocol === 'https:'

export function publicUrlFor(env: Env, key: string) {
  const base = (env.MEDIA_PUBLIC_BASE || '').replace(/\/$/, '')
  return base ? `${base}/${key}` : `/cdn/${key}`
}

/** Visitor IP, hashed so raw addresses are never stored. */
export async function visitorId(request: Request, env: Env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  return (await hmac(`${env.SESSION_SECRET || ''}|tkl-ip`, ip)).slice(0, 24)
}

const RATE_PREFIX = 'ratelimit/'
type Bucket = { count: number; resetAt: number; lockedUntil?: number }

/**
 * Small fixed-window counter kept in R2 (free tier, no extra setup).
 * `bucket` names the feature, `id` the visitor.
 */
export async function readLimit(env: Env, bucket: string, id: string): Promise<Bucket> {
  const obj = await env.MEDIA.get(`${RATE_PREFIX}${bucket}/${id}.json`)
  const now = Date.now()
  if (!obj) return { count: 0, resetAt: 0 }
  const b = (await obj.json()) as Bucket
  if (b.resetAt < now && !(b.lockedUntil && b.lockedUntil > now)) return { count: 0, resetAt: 0 }
  return b
}

export async function writeLimit(env: Env, bucket: string, id: string, b: Bucket) {
  await env.MEDIA.put(`${RATE_PREFIX}${bucket}/${id}.json`, JSON.stringify(b), { httpMetadata: { contentType: 'application/json' } })
}

export const clearLimit = (env: Env, bucket: string, id: string) => env.MEDIA.delete(`${RATE_PREFIX}${bucket}/${id}.json`)

/** Adds one hit; returns the updated bucket. */
export async function hitLimit(env: Env, bucket: string, id: string, windowMs: number) {
  const b = await readLimit(env, bucket, id)
  const now = Date.now()
  const next: Bucket = { ...b, count: b.count + 1, resetAt: b.resetAt > now ? b.resetAt : now + windowMs }
  await writeLimit(env, bucket, id, next)
  return next
}

const KEEP_INBOX_DAYS = 365 // enquiries older than this are deleted (privacy: don't keep data longer than needed)

/** Deletes old enquiries and expired rate-limit counters. Run in the background (waitUntil). */
export async function tidy(env: Env) {
  const now = Date.now()
  for (const [prefix, maxAge] of [
    [INBOX_PREFIX, KEEP_INBOX_DAYS * 864e5],
    [RATE_PREFIX, 2 * 864e5],
  ] as const) {
    let cursor: string | undefined
    do {
      const list = await env.MEDIA.list({ prefix, limit: 1000, cursor })
      const old = list.objects.filter((o) => now - o.uploaded.getTime() > maxAge).map((o) => o.key)
      if (old.length) await env.MEDIA.delete(old)
      cursor = list.truncated ? list.cursor : undefined
    } while (cursor)
  }
}
