import { useRef } from 'react'
import { useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useIsMobile } from '../../lib/hooks'

/**
 * Home hero scroll effect: the whole hero text block drifts down and fades out as you scroll past it.
 * No slide at all on phones or for reduced-motion users (fade only off for reduced motion).
 */
export function useHeroParallax() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const isMobile = useIsMobile()
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce || isMobile ? '0%' : '18%'])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0])
  return { ref, y, opacity }
}
