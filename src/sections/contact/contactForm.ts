import type { SiteSettings } from '../../content/types'

export type Fields = { firstName: string; lastName: string; email: string; phone: string; message: string }
export type Errors = Partial<Record<keyof Fields, string>>
export const EMPTY: Fields = { firstName: '', lastName: '', email: '', phone: '', message: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validate(f: Fields): Errors {
  const e: Errors = {}
  if (!f.firstName.trim()) e.firstName = 'Please enter your first name'
  if (!f.lastName.trim()) e.lastName = 'Please enter your last name'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please enter a valid email address'
  if (f.message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters)'
  return e
}

export type SendResult = { ok: true } | { ok: false; limitMsg: string }

/**
 * Sends an enquiry two ways:
 * 1) saves it to the site's own inbox (/api/contact → Cloudflare R2, visible in /admin → Inbox)
 * 2) optionally emails it through Web3Forms (free) if a key is set in /admin.
 * Counts as sent if either works. A 429 (too many messages) stops both and returns the server's message.
 */
export async function sendEnquiry(fields: Fields, site: SiteSettings, extra: { website: string; elapsed: number }): Promise<SendResult> {
  const payload = { ...fields, page: window.location.href, ...extra }
  let saved = false
  try {
    const r = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (r.status === 429) {
      const data = (await r.json().catch(() => null)) as { error?: string } | null
      return { ok: false, limitMsg: data?.error || 'Please try again later.' }
    }
    saved = r.ok
  } catch {
    saved = false
  }
  let emailed = false
  if (site.web3formsKey) {
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: site.web3formsKey,
          subject: `New enquiry from ${fields.firstName} ${fields.lastName}`,
          from_name: site.name,
          name: `${fields.firstName} ${fields.lastName}`,
          email: fields.email,
          replyto: fields.email,
          phone: fields.phone || '—',
          message: fields.message,
        }),
      })
      emailed = r.ok
    } catch {
      emailed = false
    }
  }
  return saved || emailed ? { ok: true } : { ok: false, limitMsg: '' }
}
