import { AnimatePresence, motion } from 'motion/react'
import { Logo } from '../ui/Logo'

/** Brief intro curtain with the animated logo while live content loads (max ~2.5s, usually <300ms). */
export function LoadingCurtain({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="curtain"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink text-[var(--fg)]"
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          aria-hidden="true"
        >
          <Logo animate className="h-24 w-auto [--logo-accent:currentColor] md:h-32" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
