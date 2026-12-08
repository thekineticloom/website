import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { safeHref } from './Blocks'
import { Chevron, Instagram, Mail } from './Icons'
import { Logo } from './Logo'
import { useIsMobile } from '../lib/hooks'

const ease = [0.22, 1, 0.36, 1] as const

export function Header() {
  const { industries, site } = useContent()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const menuId = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const openedByKeyboard = useRef(false)
  // Industries sub-list in the menu is a dropdown; it starts open when you are on an industry page
  const [industriesOpen, setIndustriesOpen] = useState(false)
  const isMobile = useIsMobile() // dropdown on phones only; desktop shows the full list
  // Slide the top bar away while scrolling down, bring it back when scrolling up,
  // so page text never runs underneath the logo.
  const [tucked, setTucked] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 80) setTucked(false)
      else if (y > last + 4) setTucked(true)
      else if (y < last - 4) setTucked(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
    if (open) setIndustriesOpen(location.pathname.startsWith('/industries'))
  }, [open, location.pathname])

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
    const f = window.setTimeout(() => {
      if (openedByKeyboard.current) panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    }, 60)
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
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-loom)] ${tucked && !open ? '-translate-y-full' : ''}`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="container-x flex h-18 items-center gap-3 md:h-20 md:gap-5">
        {/* Top-left animated dropdown menu */}
        {/* Phone: logo left, plain hamburger right. Desktop: circled menu button left as before. */}
        <div className="relative order-last ml-auto md:order-none md:ml-0">
          <button
            ref={btnRef}
            type="button"
            className="-mr-3 drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)] inline-flex size-12 items-center justify-center rounded-full text-[var(--fg)] md:mr-0 md:border md:border-[var(--line)] md:transition-colors md:duration-300 md:hover:bg-[var(--fg)] md:hover:text-[rgb(var(--scrim-rgb))]"
            aria-expanded={open}
            aria-controls={menuId}
            aria-haspopup="true"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onPointerDown={() => (openedByKeyboard.current = false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') openedByKeyboard.current = true
            }}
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
                className="glass-strong absolute top-[calc(100%+0.75rem)] right-0 w-[min(88vw,34rem)] origin-top-right md:right-auto md:left-0 md:origin-top-left overflow-hidden rounded-3xl p-2 shadow-2xl shadow-black/40"
                initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 24px)', y: -6 }}
                animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0 round 24px)', y: 0 }}
                exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 24px)', y: -6 }}
                transition={{ duration: 0.5, ease }}
              >
                <div className="grid gap-1 p-1 sm:grid-cols-2 sm:gap-4">
                  {groups.map((g, gi) => {
                    const collapsible = g.title === 'Industries' && isMobile
                    const shown = !collapsible || industriesOpen
                    return (
                    <div key={g.title}>
                      {collapsible ? (
                        <button
                          type="button"
                          className="menu-item flex min-h-12 w-full items-center justify-between rounded-2xl px-4 text-left text-lg transition-colors hover:bg-white/[0.07]"
                          aria-expanded={industriesOpen}
                          aria-controls={`${menuId}-industries`}
                          onClick={() => setIndustriesOpen((o) => !o)}
                        >
                          {g.title}
                          <motion.span animate={{ rotate: industriesOpen ? 180 : 0 }} transition={{ duration: 0.35, ease }} className="inline-flex">
                            <Chevron />
                          </motion.span>
                        </button>
                      ) : (
                        <p className="label-wide muted px-4 pt-2 pb-1 text-[0.65rem]! md:text-[0.65rem]!">{g.title}</p>
                      )}
                      <AnimatePresence initial={false}>
                      {shown && (
                      <motion.ul
                        id={collapsible ? `${menuId}-industries` : undefined}
                        className={`grid gap-1 overflow-hidden ${collapsible ? 'pl-3' : ''}`}
                        initial={collapsible ? { height: 0, opacity: 0 } : false}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease }}
                      >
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
                                `menu-item flex min-h-12 items-center rounded-2xl px-4 text-lg transition-colors hover:bg-white/[0.07] ${isActive ? 'run-border font-semibold' : ''}`
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  {l.label}
                                  {isActive && (
                                    <svg className="run-line" aria-hidden="true">
                                      <rect className="tail" x="0" y="0" width="100%" height="100%" rx="16" pathLength={100} />
                                      <rect className="head" x="0" y="0" width="100%" height="100%" rx="16" pathLength={100} />
                                    </svg>
                                  )}
                                </>
                              )}
                            </NavLink>
                          </motion.li>
                        ))}
                      </motion.ul>
                      )}
                      </AnimatePresence>
                    </div>
                    )
                  })}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-[var(--glass-border)] p-3">
                  <a
                    className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                    href={`mailto:${site.email}`}
                    aria-label={`Email ${site.email}`}
                    title={site.email}
                  >
                    <Mail className="h-6 w-6" />
                  </a>
                  <a
                    className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
                    href={safeHref(site.instagramUrl)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Instagram ${site.instagramHandle}`}
                    title={site.instagramHandle}
                  >
                    <Instagram className="h-6 w-6" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Link to="/" className="flex min-h-11 items-center gap-3 drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)]" aria-label={`${site.name} home`}>
          <Logo className="h-8 w-auto md:h-10 [--logo-accent:currentColor] day:[--logo-accent:var(--color-cream)]" />
          <span className="hidden text-sm font-semibold lg:inline">{site.tagline}</span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)]" aria-label="Primary">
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
