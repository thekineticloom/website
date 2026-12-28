import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence } from 'motion/react'
import { useContent } from '../../content/ContentProvider'
import { LogoPlate } from '../ui/LogoPlate'
import { useHideOnScroll } from '../../lib/scroll'
import { menuLinks } from './menuLinks'
import { MenuButton } from './MenuButton'
import { SiteMenu } from './SiteMenu'
import { DesktopNav } from './DesktopNav'

/**
 * Fixed top bar. Phone: logo left, plain hamburger right. Desktop: circled menu button left, logo, text links right.
 * The original logo hangs from the top edge on its Cold white plate. Hides while scrolling down and comes back on scroll up, so page text never runs under the logo.
 */
export function Header() {
  const content = useContent()
  const { site } = content
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const menuId = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const openedByKeyboard = useRef(false)
  const tucked = useHideOnScroll()

  // Close on route change
  useEffect(() => setOpen(false), [location.pathname, location.hash])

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
      className={`fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-black/70 to-transparent transition-transform duration-500 ease-[var(--ease-loom)] ${tucked && !open ? '-translate-y-[102%]' : ''}`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="container-x flex h-24 items-center gap-3 md:gap-5">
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
                links={menuLinks(content)}
                site={site}
              />
            )}
          </AnimatePresence>
        </div>

        <Link to="/" className="flex items-center gap-4" aria-label={`${site.name} home`}>
          <LogoPlate />
          <span className="hidden text-base font-medium whitespace-nowrap xl:inline">{site.tagline}</span>
        </Link>

        <DesktopNav />
      </div>
    </header>
  )
}
