import { AnimatePresence, motion } from 'motion/react'
import { LogoPlate } from '../ui/LogoPlate'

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
          <LogoPlate animate className="p-6 md:p-8" size="w-40 md:w-56" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
