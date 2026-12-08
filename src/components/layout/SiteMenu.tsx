import type { KeyboardEvent, RefObject } from 'react'
import { NavLink } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import type { SiteSettings } from '../../content/types'
import { ease } from '../motion/ease'
import { Chevron, Instagram, Mail } from '../ui/Icons'
import { RunLine } from '../ui/RunLine'
import { safeHref } from '../../lib/links'
import type { NavLinkItem } from './menuLinks'

interface Props {
  ref: RefObject<HTMLDivElement | null>
  menuId: string
  groups: { title: string; links: NavLinkItem[] }[]
  site: SiteSettings
  /** Phones: the Industries list is a dropdown. Desktop: always shown. */
  isMobile: boolean
  industriesOpen: boolean
  onToggleIndustries: () => void
}

/** The glass dropdown menu: link groups (current page has the running light), then email + Instagram icons. */
export function SiteMenu({ ref, menuId, groups, site, isMobile, industriesOpen, onToggleIndustries }: Props) {
  // Arrow-key navigation inside the menu
  const onPanelKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const links = Array.from(ref.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])
    const i = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length
    links[next]?.focus()
  }

  return (
    <motion.div
      ref={ref}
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
                  onClick={onToggleIndustries}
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
                              {isActive && <RunLine radius={16} />}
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
  )
}
