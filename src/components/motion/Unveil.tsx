import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ease } from './ease'

/** Picture reveal: the frame opens from the bottom up once, as it scrolls in. Pass sizing classes; children fill the frame. */
export function Unveil({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  // The outer box is what gets watched: a fully clipped element would never count as "in view"
  return (
    <motion.div className={className} initial={reduce ? false : 'shut'} whileInView="open" viewport={{ once: true, margin: '0px 0px -8% 0px' }}>
      <motion.div
        className="relative h-full w-full"
        variants={{ shut: { clipPath: 'inset(100% 0 0 0)' }, open: { clipPath: 'inset(0% 0 0 0)' } }}
        transition={{ duration: 1.2, ease, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
