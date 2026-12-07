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

function secret(env: Env) {
  const s = env.SESSION_SECRET || env.ADMIN_PASSWORD
  if (!s) throw new Error('ADMIN_PASSWORD is not configured')
  return s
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
