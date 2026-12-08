export type NavLinkItem = { label: string; href: string }

/** Desktop top-bar links (shown next to the logo on wide screens). */
export const INLINE_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
]

/** The dropdown menu: one list, in this order. */
export const MENU_LINKS: NavLinkItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'What We Do', href: '/what-we-do' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Our Process', href: '/process' },
  { label: 'Contact', href: '/contact' },
]
