import type { ReactNode } from 'react'
import type { Media } from '../../content/types'
import { MediaView } from './MediaView'
import type { Scrim } from './scrims'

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
