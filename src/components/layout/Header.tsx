import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence } from 'motion/react'
import { useContent } from '../../content/ContentProvider'
import { Logo } from '../ui/Logo'
import { useIsMobile } from '../../lib/hooks'
import { useHideOnScroll } from '../../lib/scroll'
import { menuGroups } from './menuLinks'
import { MenuButton } from './MenuButton'
import { SiteMenu } from './SiteMenu'
import { DesktopNav } from './DesktopNav'

/**
 * Fixed top bar. Phone: logo left, plain hamburger right. Desktop: circled menu button left, logo, text links right.
 * Hides while scrolling down and comes back on scroll up, so page text never runs under the logo.
 */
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
  const tucked = useHideOnScroll()
  const groups = menuGroups(industries.items)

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-loom)] ${tucked && !open ? '-translate-y-full' : ''}`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="container-x flex h-18 items-center gap-3 md:h-20 md:gap-5">
        <div className="relative order-last ml-auto md:order-none md:ml-0">
          <MenuButton
            ref={btnRef}
            open={open}
            menuId={menuId}
            onToggle={() => setOpen((o) => !o)}
            onKeyboardOpen={(k) => (openedByKeyboard.current = k)}
          />
          <AnimatePresence>
            {open && (
              <SiteMenu
                ref={panelRef}
                menuId={menuId}
                groups={groups}
                site={site}
                isMobile={isMobile}
                industriesOpen={industriesOpen}
                onToggleIndustries={() => setIndustriesOpen((o) => !o)}
              />
            )}
          </AnimatePresence>
        </div>

        <Link to="/" className="flex min-h-11 items-center gap-3 drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)]" aria-label={`${site.name} home`}>
          <Logo className="h-8 w-auto md:h-10 [--logo-accent:currentColor] day:[--logo-accent:var(--color-cream)]" />
          <span className="hidden text-sm font-semibold lg:inline">{site.tagline}</span>
        </Link>

        <DesktopNav />
      </div>
    </header>
  )
}
