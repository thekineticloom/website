import { useContent } from '../content/ContentProvider'
import { MediaSection } from '../components/backgrounds/MediaSection'
import { useSeo } from '../lib/seo'
import { HeroSection } from '../sections/home/HeroSection'
import { ServicesIntro } from '../sections/home/ServicesIntro'
import { IndustryStrips } from '../sections/home/IndustryStrips'
import { ProcessTeaser } from '../sections/home/ProcessTeaser'
import { Testimonials } from '../sections/shared/Testimonials'
import { CtaBand } from '../sections/shared/CtaBand'

export default function Home() {
  const { home } = useContent()
  useSeo()
  return (
    <>
      <HeroSection />
      {/* What we do + Who we move share one pinned video background */}
      <MediaSection media={home.background} scrim="deep" sticky className="pt-28 pb-16 md:pt-36 md:pb-24" label="What we do and who we move">
        <ServicesIntro />
        <IndustryStrips />
        <ProcessTeaser />
      </MediaSection>
      <Testimonials />
      <CtaBand />
    </>
  )
}
