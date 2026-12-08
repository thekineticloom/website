import { useContent } from '../content/ContentProvider'
import { PageBackdrop } from '../components/backgrounds/PageBackdrop'
import { PageIntro } from '../components/ui/PageIntro'
import { useSeo } from '../lib/seo'
import { GalleryGrid } from '../sections/gallery/GalleryGrid'
import { GalleryMore } from '../sections/gallery/GalleryMore'
import { CtaBand } from '../sections/shared/CtaBand'

export default function Gallery() {
  const { gallery } = useContent()
  useSeo()
  return (
    <>
      <PageBackdrop media={gallery.background} scrim="deep" />
      <div className="container-x pt-safe-header pb-20 md:pb-28">
        <PageIntro kicker={gallery.kicker} heading={gallery.heading} intro={gallery.intro} />
        <GalleryGrid />
        <GalleryMore />
      </div>
      <CtaBand />
    </>
  )
}
