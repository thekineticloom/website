import type { KeyboardEvent, RefObject } from 'react'
import { NavLink } from 'react-router'
import { motion } from 'motion/react'
import type { SiteSettings } from '../../content/types'
import { ease } from '../motion/ease'
import { Instagram, Mail, WhatsApp } from '../ui/Icons'
import { RunLine } from '../ui/RunLine'
import { safeHref, whatsappUrl } from '../../lib/links'
import type { NavLinkItem } from './menuLinks'

interface Props {
  ref: RefObject<HTMLDivElement | null>
  menuId: string
  links: NavLinkItem[]
  site: SiteSettings
}

/** The glass dropdown menu: one list of pages in the wide label font (current page has the running light), then email + Instagram icons. */
export function SiteMenu({ ref, menuId, links, site }: Props) {
  // Arrow-key navigation inside the menu
  const onPanelKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const all = Array.from(ref.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])
    const i = all.indexOf(document.activeElement as HTMLAnchorElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % all.length : (i - 1 + all.length) % all.length
    all[next]?.focus()
  }

  return (
    <motion.div
      ref={ref}
      id={menuId}
      role="menu"
      aria-label="Site menu"
      onKeyDown={onPanelKey}
      className="glass-strong absolute top-[calc(100%+0.75rem)] right-0 w-[min(88vw,22rem)] origin-top-right md:right-auto md:left-0 md:origin-top-left overflow-hidden rounded-3xl p-2 shadow-2xl shadow-black/40"
      initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 24px)', y: -6 }}
      animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0 round 24px)', y: 0 }}
      exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 24px)', y: -6 }}
      transition={{ duration: 0.5, ease }}
    >
      <ul className="grid gap-1 p-1">
        {links.map((l, li) => (
          <motion.li key={l.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + li * 0.035, duration: 0.35, ease }}>
            <NavLink
              to={l.href}
              end
              role="menuitem"
              className={({ isActive }) =>
                `menu-item font-wide flex min-h-12 items-center rounded-2xl px-4 text-[0.8rem] tracking-[0.14em] uppercase transition-colors hover:bg-white/[0.07] md:text-sm ${isActive && !l.href.includes('#') ? 'run-border' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && !l.href.includes('#') && <RunLine radius={16} />}
                </>
              )}
            </NavLink>
          </motion.li>
        ))}
      </ul>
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
        {whatsappUrl(site.whatsapp) && (
          <a
            className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            href={whatsappUrl(site.whatsapp)}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp us"
            title="WhatsApp us"
          >
            <WhatsApp className="h-6 w-6" />
          </a>
        )}
      </div>
    </motion.div>
  )
}
