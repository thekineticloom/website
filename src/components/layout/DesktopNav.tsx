import { NavLink } from 'react-router'
import { motion } from 'motion/react'
import { INLINE_LINKS } from './menuLinks'

/** Desktop-only text links in the top bar, with a sliding underline under the current page. */
export function DesktopNav() {
  return (
    <nav className="ml-auto hidden items-center md:flex lg:gap-1 drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)]" aria-label="Primary">
      {INLINE_LINKS.map((l) => (
        <NavLink
          key={l.href}
          to={l.href}
          end={l.href === '/'}
          className={({ isActive }) =>
            `relative flex min-h-11 items-center px-2 text-sm font-medium whitespace-nowrap lg:px-3 transition-opacity hover:opacity-100 ${isActive ? 'opacity-100' : 'opacity-80'}`
          }
        >
          {({ isActive }) => (
            <>
              {l.label}
              {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-2 bottom-2 lg:inset-x-3 h-px bg-current" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
