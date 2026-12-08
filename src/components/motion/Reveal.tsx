import type { ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'motion/react'
import { ease } from './ease'

/** Fade/slide-in on scroll. Motion automatically respects prefers-reduced-motion via MotionConfig. */
export function Reveal({ children, delay = 0, y = 28, className, ...rest }: { children: ReactNode; delay?: number; y?: number } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
