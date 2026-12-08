import type { ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'motion/react'
import type { Media } from '../content/types'
import { MediaView } from './MediaView'

type Scrim = 'hero' | 'page' | 'navy' | 'card' | 'none' | 'deep'

interface SectionProps {
  media: Media
  children: ReactNode
  className?: string
  scrim?: Scrim
  id?: string
  priority?: boolean
  /** Full viewport height (100dvh). */
  full?: boolean
  label?: string
  /** Tall section: the background stays pinned to the screen while the content scrolls over it. */
  sticky?: boolean
}

/** A section that ALWAYS sits on a full-bleed photo or video — never a flat colour. */
export function MediaSection({ media, children, className = '', scrim = 'page', id, priority, full, label, sticky }: SectionProps) {
  if (sticky)
    return (
      <section id={id} aria-label={label} className={`relative isolate overflow-clip ${className}`}>
        <div className="absolute inset-0 -z-20" aria-hidden="true">
          <div className="sticky top-0 h-[100lvh] overflow-hidden">
            <MediaView media={media} priority={priority} />
            {scrim !== 'none' && <div className={`scrim-${scrim} absolute inset-0`} />}
          </div>
        </div>
        {children}
      </section>
    )
  return (
    <section id={id} aria-label={label} className={`relative isolate overflow-hidden ${full ? 'min-h-screen-safe' : ''} ${className}`}>
      <MediaView media={media} priority={priority} className="-z-20" />
      {scrim !== 'none' && <div className={`scrim-${scrim} absolute inset-0 -z-10`} aria-hidden="true" />}
      {children}
    </section>
  )
}

/** Fixed full-viewport media behind a whole page; content scrolls over it. */
export function PageBackdrop({ media, scrim = 'page' }: { media: Media; scrim?: Scrim }) {
  return (
    <div className="fixed inset-0 -z-30" aria-hidden="true">
      <MediaView media={media} priority pauseOffscreen={false} />
      {scrim !== 'none' && <div className={`scrim-${scrim} absolute inset-0`} />}
    </div>
  )
}

const ease = [0.22, 1, 0.36, 1] as const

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

/** Big Audiowide display title, as in CONTACT / MOTORSPORT / FITNESS from the designs. */
export function DisplayTitle({ children, as: Tag = 'h1', className = '' }: { children: ReactNode; as?: 'h1' | 'h2' | 'h3'; className?: string }) {
  return <Tag className={`h-display text-[clamp(2.75rem,11vw,9rem)] ${className}`}>{children}</Tag>
}
