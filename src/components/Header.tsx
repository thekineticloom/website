import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { Logo } from './Logo'

const ease = [0.22, 1, 0.36, 1] as const

export function Header() {
  const { industries, site } = useContent()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const menuId = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const groups = [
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
      links: [{ label: 'All Industries', href: '/industries' }, ...industries.items.map((i) => ({ label: i.title, href: `/industries/${i.slug}` }))],
    },
  ]

  // Close on route change
  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Esc to close, click/tap outside to close, focus first link on open
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!panelRef.current?.contains(t) && !btnRef.current?.contains(t)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    const f = window.setTimeout(() => panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus(), 60)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      window.clearTimeout(f)
    }
  }, [open])

  // Arrow-key navigation inside the menu
  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const links = Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])
    const i = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length
    links[next]?.focus()
  }

  const inline = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Our Work', href: '/industries' },
    { label: 'Contact', href: '/contact' },
  ]

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[background,backdrop-filter,border-color] duration-500"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div
        className={`absolute inset-0 -z-10 border-b transition-opacity duration-500 ${scrolled || open ? 'glass-strong opacity-100' : 'border-transparent opacity-0'}`}
        aria-hidden="true"
      />
      <div className="container-x flex h-18 items-center gap-3 md:h-20 md:gap-5">
        {/* Top-left animated dropdown menu */}
        <div className="relative">
          <button
            ref={btnRef}
            type="button"
            className="pill size-12 justify-center p-0"
            aria-expanded={open}
            aria-controls={menuId}
            aria-haspopup="true"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <motion.span
                className="absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current"
                animate={open ? { y: 6, rotate: 45 } : { y: 0, rotate: 0 }}
                transition={{ duration: 0.35, ease }}
              />
              <motion.span
                className="absolute left-0 top-1.5 h-0.5 w-5 rounded-full bg-current"
                animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.4 : 1 }}
                transition={{ duration: 0.25, ease }}
              />
              <motion.span
                className="absolute left-0 top-3 h-0.5 w-5 rounded-full bg-current"
                animate={open ? { y: -6, rotate: -45 } : { y: 0, rotate: 0 }}
                transition={{ duration: 0.35, ease }}
              />
            </span>
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                id={menuId}
                role="menu"
                aria-label="Site menu"
                onKeyDown={onPanelKey}
                className="glass-strong absolute top-[calc(100%+0.75rem)] left-0 w-[min(88vw,34rem)] origin-top-left overflow-hidden rounded-3xl p-2 shadow-2xl shadow-black/40"
                initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 24px)', y: -6 }}
                animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0 round 24px)', y: 0 }}
                exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 24px)', y: -6 }}
                transition={{ duration: 0.5, ease }}
              >
                <div className="grid gap-1 p-2 sm:grid-cols-2 sm:gap-4">
                  {groups.map((g, gi) => (
                    <div key={g.title}>
                      <p className="label-wide muted px-3 pt-2 pb-1 text-[0.65rem]! md:text-[0.65rem]!">{g.title}</p>
                      <ul>
                        {g.links.map((l, li) => (
                          <motion.li
                            key={l.href}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.08 + (gi * 5 + li) * 0.035, duration: 0.35, ease }}
                          >
                            <NavLink
                              to={l.href}
                              end
                              role="menuitem"
                              className={({ isActive }) =>
                                `flex min-h-11 items-center rounded-xl px-3 text-lg transition-colors hover:bg-white/10 day:hover:bg-white/10 ${isActive ? 'font-semibold' : ''}`
                              }
                            >
                              {l.label}
                            </NavLink>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-[var(--glass-border)] p-3">
                  <a className="pill text-xs" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                  <a className="pill text-xs" href={site.instagramUrl} target="_blank" rel="noreferrer">
                    {site.instagramHandle}
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Link to="/" className="flex min-h-11 items-center gap-3" aria-label={`${site.name} home`}>
          <Logo className="h-8 w-auto md:h-10 [--logo-accent:currentColor] day:[--logo-accent:var(--color-cream)]" />
          <span className="hidden text-sm font-semibold lg:inline">{site.tagline}</span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
          {inline.map((l) => (
            <NavLink
              key={l.href}
              to={l.href}
              end={l.href === '/'}
              className={({ isActive }) =>
                `relative flex min-h-11 items-center px-3 text-sm font-medium transition-opacity hover:opacity-100 ${isActive ? 'opacity-100' : 'opacity-80'}`
              }
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-3 bottom-2 h-px bg-current" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

      </div>
    </header>
  )
}
