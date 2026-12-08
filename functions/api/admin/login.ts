import {
  clearLimit,
  clearSessionCookie,
  createSessionCookie,
  error,
  hitLimit,
  isAuthed,
  isSecure,
  json,
  readLimit,
  safeEqual,
  visitorId,
  writeLimit,
  type Env,
} from '../../_lib/util'

const MAX_FAILS = 5 // wrong passwords allowed per visitor...
const WINDOW_MS = 15 * 60_000 // ...in this window
const LOCK_MS = 15 * 60_000 // then locked out for this long
const GLOBAL_MAX = 50 // wrong passwords from everyone combined per hour before login pauses

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => json({ authed: await isAuthed(request, env) })

const lockedMsg = (until: number) => {
  const mins = Math.max(1, Math.ceil((until - Date.now()) / 60_000))
  return `Too many wrong passwords. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const id = await visitorId(request, env)
  const [mine, all] = await Promise.all([readLimit(env, 'login', id), readLimit(env, 'login', 'all')])
  const now = Date.now()
  if (mine.lockedUntil && mine.lockedUntil > now) return error(429, lockedMsg(mine.lockedUntil))
  if (all.count >= GLOBAL_MAX && all.resetAt > now) return error(429, lockedMsg(all.resetAt))

  let password = ''
  try {
    password = String(((await request.json()) as { password?: string }).password ?? '').slice(0, 500)
  } catch {
    return error(400, 'Invalid request')
  }
  // Small fixed delay slows down password guessing
  await new Promise((r) => setTimeout(r, 600))
  if (!password || !(await safeEqual(password, env.ADMIN_PASSWORD!))) {
    const [b] = await Promise.all([hitLimit(env, 'login', id, WINDOW_MS), hitLimit(env, 'login', 'all', 60 * 60_000)])
    if (b.count >= MAX_FAILS) {
      const until = Date.now() + LOCK_MS
      await writeLimit(env, 'login', id, { ...b, lockedUntil: until, resetAt: until })
      return error(429, lockedMsg(until))
    }
    const left = MAX_FAILS - b.count
    return error(401, `Wrong password. ${left} attempt${left === 1 ? '' : 's'} left before a 15-minute pause.`)
  }
  await clearLimit(env, 'login', id)
  return json({ ok: true }, { headers: { 'Set-Cookie': await createSessionCookie(env, isSecure(request)) } })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request }) =>
  json({ ok: true }, { headers: { 'Set-Cookie': clearSessionCookie(isSecure(request)) } })
