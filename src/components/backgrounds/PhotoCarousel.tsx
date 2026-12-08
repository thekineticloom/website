import { useEffect, useState } from 'react'
import type { Media } from '../../content/types'
import { usePrefersReducedMotion } from '../../lib/hooks'

/** Background photos that cross-fade every `seconds`, looping. One photo (or reduced motion) = still. CSS: .cta-photo */
export function PhotoCarousel({ photos, seconds = 2 }: { photos: Media[]; seconds?: number }) {
  const reduce = usePrefersReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce || photos.length < 2) return
    const t = window.setInterval(() => setI((n) => (n + 1) % photos.length), seconds * 1000)
    return () => window.clearInterval(t)
  }, [reduce, photos.length, seconds])
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
      {photos.map((p, k) => (
        <img
          key={k}
          src={p.src}
          alt=""
          loading={k < 2 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className={`cta-photo absolute inset-0 h-full w-full object-cover ${k === i ? 'is-on' : ''}`}
          style={{ objectPosition: p.focus || '50% 50%' }}
        />
      ))}
    </div>
  )
}
