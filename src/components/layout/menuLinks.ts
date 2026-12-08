import type { Industry } from '../../content/types'

export type NavLinkItem = { label: string; href: string }

/** Desktop top-bar links (shown next to the logo on wide screens). */
export const INLINE_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Work', href: '/industries' },
  { label: 'Contact', href: '/contact' },
]

/** Dropdown menu groups. The Industries list comes from the editor. */
export function menuGroups(industries: Industry[]): { title: string; links: NavLinkItem[] }[] {
  return [
    {
      title: 'Explore',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About Us', href: '/about' },
        { label: 'What We Do', href: '/what-we-do' },
        { label: 'Our Process', href: '/process' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Industries',
      links: [{ label: 'All Industries', href: '/industries' }, ...industries.map((i) => ({ label: i.title, href: `/industries/${i.slug}` }))],
    },
  ]
}
