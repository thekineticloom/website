import type { SiteContent } from '../../content/types'
import { completeCaseStudies, completePackages } from '../../lib/complete'

export type NavLinkItem = { label: string; href: string }

/** Desktop top-bar links, in menu order. */
export const INLINE_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'What We Do', href: '/what-we-do' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Our Process', href: '/process' },
  { label: 'Contact', href: '/contact' },
]

/** The dropdown menu: the same pages, plus Packages and Case studies once they have real content. */
export function menuLinks(c: SiteContent): NavLinkItem[] {
  const links = [...INLINE_LINKS]
  if (completePackages(c).length) links.splice(3, 0, { label: c.packages.heading, href: '/what-we-do#packages' })
  if (completeCaseStudies(c).length) links.splice(links.length - 2, 0, { label: c.caseStudies.heading, href: '/#case-studies' })
  return links
}
