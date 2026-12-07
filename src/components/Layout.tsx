import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { Header } from './Header'
import { Footer } from './Blocks'
import { useTheme } from '../lib/theme'
import { useContentState } from '../content/ContentProvider'
import { Logo } from './Logo'

export function Layout() {
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()
  const { ready } = useContentState()

  // Move focus to main content on navigation (screen readers + keyboard users)
  useEffect(() => {
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="pill pill-solid sr-only fixed top-3 left-3 z-[100] focus:not-sr-only">
        Skip to content
      </a>
      <Header theme={theme} onToggleTheme={toggle} />
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          id="main"
          tabIndex={-1}
          className="relative isolate outline-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <ScrollRestoration />

      {/* Brief intro curtain while live content loads (max ~2.5s, usually <300ms) */}
      <AnimatePresence>
        {!ready && (
          <motion.div
            key="curtain"
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#05060a] text-white"
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            aria-hidden="true"
          >
            <Logo animate className="h-24 w-auto [--logo-accent:currentColor] md:h-32" />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
