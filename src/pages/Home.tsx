import { useContent } from '../content/ContentProvider'
import { MediaSection } from '../components/backgrounds/MediaSection'
import { useHashScroll } from '../lib/scroll'
import { useSeo } from '../lib/seo'
import { HeroSection } from '../sections/home/HeroSection'
import { ServicesIntro } from '../sections/home/ServicesIntro'
import { WorkIntro } from '../sections/home/WorkIntro'
import { GalleryReel } from '../sections/home/GalleryReel'
import { CaseStudies } from '../sections/home/CaseStudies'
import { Testimonials } from '../sections/shared/Testimonials'
import { CtaBand } from '../sections/shared/CtaBand'

export default function Home() {
  const { home } = useContent()
  useSeo()
  // The menu's "Case studies" link opens /#case-studies
  useHashScroll(450)
  return (
    <>
      <HeroSection />
      {/* What we do, What we've done, Gallery and Case studies share one pinned video background */}
      <MediaSection media={home.background} scrim="deep" sticky className="pt-28 pb-16 md:pt-36 md:pb-24" label="What we do and what we've done">
        <ServicesIntro />
        <WorkIntro />
        <GalleryReel />
        <CaseStudies />
      </MediaSection>
      <Testimonials />
      <CtaBand />
    </>
  )
}
