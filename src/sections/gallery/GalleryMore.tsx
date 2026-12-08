import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow, Instagram } from '../../components/ui/Icons'
import { RunPill } from '../../components/ui/RunPill'

/** Bottom of the gallery page: "Want to see more?" with Instagram and form buttons. */
export function GalleryMore() {
  const { gallery } = useContent()
  return (
    <div className="mt-20 md:mt-28">
      <Reveal>
        <h2 className="label-wide">{gallery.moreHeading}</h2>
        <p className="mt-5 max-w-2xl text-lg leading-snug font-semibold md:text-2xl">{gallery.moreBody}</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3 md:mt-10">
        {gallery.morePrimary.label && (
          <RunPill href={gallery.morePrimary.href}>
            {/instagram\.com/i.test(gallery.morePrimary.href) && <Instagram className="h-4 w-4" />}
            {gallery.morePrimary.label}
          </RunPill>
        )}
        {gallery.moreSecondary.label && (
          <RunPill href={gallery.moreSecondary.href} delay={-2.5}>
            {gallery.moreSecondary.label} <Arrow />
          </RunPill>
        )}
      </Reveal>
    </div>
  )
}
