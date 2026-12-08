import { useContent } from '../content/ContentProvider'
import { PageBackdrop } from '../components/backgrounds/PageBackdrop'
import { PageIntro } from '../components/ui/PageIntro'
import { useSeo } from '../lib/seo'
import { IndustryCards } from '../sections/industries/IndustryCards'
import { FeaturedWork } from '../sections/industries/FeaturedWork'
import { CtaBand } from '../sections/shared/CtaBand'

export default function Industries() {
  const { industries } = useContent()
  useSeo()
  return (
    <>
      <PageBackdrop media={industries.background} />
      <div className="container-x pt-safe-header pb-20 md:pb-28">
        <PageIntro kicker={industries.kicker} heading={industries.heading} intro={industries.intro} />
        <IndustryCards />
        <FeaturedWork />
      </div>
      <CtaBand />
    </>
  )
}
