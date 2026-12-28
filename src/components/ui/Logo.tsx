import { motion, useReducedMotion } from 'motion/react'
import { LOGO_PATHS, LOGO_VIEWBOX } from './logoPaths'
import { ease } from '../motion/ease'

interface Props {
  className?: string
  /** Play the reveal animation (hero / intro). */
  animate?: boolean
  /** Delay before the reveal starts, seconds. */
  delay?: number
  title?: string
}


/**
 * The Kinetic Loom logo as crisp SVG. Colours follow the theme:
 * frame/lens/"the" = currentColor, "Kinetic Loom" + dot = --logo-accent (not set on the site, so the whole logo is one Cold white silhouette).
 * Reveal: frame wipes in like a film gate opening → lens slides out → wordmark rises → REC dot blinks on.
 */
export function Logo({ className = '', animate = false, delay = 0, title = 'The Kinetic Loom' }: Props) {
  const reduce = useReducedMotion()
  const on = animate && !reduce
  const t = (d: number) => ({ duration: 0.9, ease, delay: delay + d })

  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label={title} fill="currentColor">
      <title>{title}</title>
      <defs>
        <clipPath id="tkl-word-clip">
          <motion.rect
            x="0"
            width="1016"
            initial={on ? { y: 624, height: 0 } : false}
            animate={{ y: 0, height: 624 }}
            transition={t(0.55)}
          />
        </clipPath>
      </defs>

      <motion.path
        d={LOGO_PATHS.frame}
        fillRule="evenodd"
        initial={on ? { clipPath: 'inset(0 100% 0 0)', opacity: 0 } : false}
        animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
        transition={t(0)}
      />
      <motion.path
        d={LOGO_PATHS.bar}
        fillRule="evenodd"
        initial={on ? { clipPath: 'inset(0 0 0 100%)', opacity: 0 } : false}
        animate={{ clipPath: 'inset(0 0 0 0%)', opacity: 1 }}
        transition={t(0.2)}
      />
      <motion.path
        d={LOGO_PATHS.lens}
        fillRule="evenodd"
        initial={on ? { x: -120, opacity: 0 } : false}
        animate={{ x: 0, opacity: 1 }}
        transition={t(0.45)}
      />
      <g clipPath={on ? 'url(#tkl-word-clip)' : undefined}>
        <motion.path
          d={LOGO_PATHS.the}
          fillRule="evenodd"
          initial={on ? { y: 40, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }}
          transition={t(0.6)}
        />
        <motion.path
          d={LOGO_PATHS.word}
          fillRule="evenodd"
          style={{ fill: 'var(--logo-accent, currentColor)' }}
          initial={on ? { y: 60, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }}
          transition={t(0.7)}
        />
      </g>
      <motion.path
        d={LOGO_PATHS.dot}
        style={{ fill: 'var(--logo-dot, var(--logo-accent, currentColor))', transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={on ? { scale: 0, opacity: 0 } : false}
        animate={on ? { scale: [0, 1.4, 1], opacity: [0, 1, 1] } : { scale: 1, opacity: 1 }}
        transition={{ ...t(1.1), duration: 0.6 }}
      />
    </svg>
  )
}
