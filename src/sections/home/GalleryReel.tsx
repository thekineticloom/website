import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow } from '../../components/ui/Icons'
import { RunPill } from '../../components/ui/RunPill'
import { useIsMobile } from '../../lib/hooks'

/**
 * Home "Gallery" block: one wide block of looping gallery snippets side by side
 * (first 2 on phones, first 4 on desktop), the Gallery label and a running-light button to /gallery.
 * Loops come straight from the gallery list in /admin (photos stay on the gallery page only).
 */
export function GalleryReel() {
  const { gallery } = useContent()
  const isMobile = useIsMobile()
  const clips = gallery.clips.map((c) => c.preview).filter((m) => m?.src && m.type === 'video').slice(0, isMobile ? 2 : 4)
  if (!clips.length) return null
  return (
    <Reveal className="container-x mt-12 md:mt-16 md:max-w-none md:px-0">
      <div className="relative isolate h-[58vh] min-h-80 overflow-hidden rounded-2xl md:h-[68vh] md:min-h-[26rem] md:rounded-xl">
        <div className="absolute inset-0 -z-20 grid gap-0.5" style={{ gridTemplateColumns: `repeat(${clips.length}, minmax(0, 1fr))` }}>
          {clips.map((m, i) => (
            <div key={`${m.src}-${i}`} className="relative overflow-hidden">
              <MediaView media={m} />
            </div>
          ))}
        </div>
        <div className="gallery-reel-scrim absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container-x flex h-full flex-col justify-end gap-5 pb-7 text-white md:flex-row md:items-end md:justify-between md:pb-12">
          <h2 className="h-display text-[clamp(2.75rem,12vw,7.5rem)]">{gallery.homeLabel}</h2>
          {gallery.homeButton.label && (
            <div className="md:mb-3">
              <RunPill href={gallery.homeButton.href} delay={-1.5}>
                {gallery.homeButton.label} <Arrow />
              </RunPill>
            </div>
          )}
        </div>
      </div>
    </Reveal>
  )
}
