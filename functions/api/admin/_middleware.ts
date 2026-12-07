import { error, isAuthed, type Env } from '../../_lib/util'

/** Guards every /api/admin/* route except login. Mutations also need a custom header (blocks cross-site form posts). */
export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const path = new URL(request.url).pathname
  if (!env.ADMIN_PASSWORD) return error(503, 'Admin is not set up yet: add an ADMIN_PASSWORD secret in Cloudflare Pages settings.')
  if (path === '/api/admin/login') return next()
  if (!(await isAuthed(request, env))) return error(401, 'Please log in')
  if (request.method !== 'GET' && request.headers.get('X-TKL-Admin') !== '1') return error(403, 'Missing admin header')
  return next()
}
