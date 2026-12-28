import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { Header } from './Header'
import { LoadingCurtain } from './LoadingCurtain'
import { Footer } from '../../sections/shared/Footer'
import { useTheme } from '../../lib/theme'
import { useContentState } from '../../content/ContentProvider'

/** Every public page: skip link, top bar, page fade between routes, footer, loading curtain. */
export function Layout() {
  useTheme()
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
      <Header />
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
      {/* First loads all share the key "default": use the path, so one page never opens at another page's scroll position */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
      <LoadingCurtain show={!ready} />
    </MotionConfig>
  )
}
