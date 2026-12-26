import type { Link } from '../content/types'

/** Only web, email and phone links are allowed (blocks script links pasted into the editor). */
export const safeHref = (href: string | undefined) => {
  const h = (href || '').trim()
  return /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(h) ? h : '#'
}

/** Type this in a button's link field in /admin to make it a WhatsApp button. */
export const WHATSAPP_LINK = 'whatsapp'
const WHATSAPP_TEXT = "Hi, I found The Kinetic Loom through your website. I'd like to talk about content for my brand."

/** wa.me address with the message filled in, or '' when no usable number is set. */
export function whatsappUrl(number: string | undefined) {
  const digits = (number || '').replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 15 ? `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_TEXT)}` : ''
}

/** Turns a WhatsApp button into a real link; while no number is set it becomes "Contact us". Other buttons pass through. */
export function resolveLink(link: Link, site: { whatsapp?: string }): Link {
  if (link.href.trim().toLowerCase() !== WHATSAPP_LINK || !link.label.trim()) return link
  const href = whatsappUrl(site.whatsapp)
  return href ? { label: link.label, href } : { label: 'Contact us', href: '/contact' }
}
