import { clearSessionCookie, createSessionCookie, error, isAuthed, isSecure, json, safeEqual, type Env } from '../../_lib/util'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => json({ authed: await isAuthed(request, env) })

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let password = ''
  try {
    password = String(((await request.json()) as { password?: string }).password ?? '')
  } catch {
    return error(400, 'Invalid request')
  }
  // Small fixed delay slows down password guessing
  await new Promise((r) => setTimeout(r, 600))
  if (!password || !(await safeEqual(password, env.ADMIN_PASSWORD!))) return error(401, 'Wrong password')
  return json({ ok: true }, { headers: { 'Set-Cookie': await createSessionCookie(env, isSecure(request)) } })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request }) =>
  json({ ok: true }, { headers: { 'Set-Cookie': clearSessionCookie(isSecure(request)) } })
