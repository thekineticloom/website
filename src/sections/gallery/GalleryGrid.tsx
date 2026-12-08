import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'

/** Gallery page: every clip as a portrait tile, looping silently. 2 across on phones, 3 on tablets, 4 on desktop. */
export function GalleryGrid() {
  const { gallery } = useContent()
  const clips = gallery.clips.filter((c) => c?.src)
  return (
    <ul className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3 md:mt-16 md:gap-4 lg:grid-cols-4" aria-label="Gallery clips">
      {clips.map((m, i) => (
        <li key={`${m.src}-${i}`}>
          <Reveal delay={(i % 4) * 0.06} className="relative aspect-[9/16] overflow-hidden rounded-xl bg-white/[0.03] md:rounded-2xl">
            <MediaView media={m} />
          </Reveal>
        </li>
      ))}
    </ul>
  )
}
