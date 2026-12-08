import { Link } from 'react-router'
import type { Industry } from '../../content/types'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { Reveal } from '../../components/motion/Reveal'
import { DisplayTitle } from '../../components/ui/DisplayTitle'
import { ArrowLeft } from '../../components/ui/Icons'

/** Industry page hero: big title over media, like the CONTACT / Task-Solution designs. */
export function IndustryHero({ ind }: { ind: Industry }) {
  return (
    <MediaSection media={ind.heroMedia} scrim="hero" priority label={ind.title} className="flex min-h-[80dvh] items-end">
      <div className="container-x pt-safe-header w-full pb-14 md:pb-20">
        <Link to="/industries" className="pill mb-8 text-xs">
          <ArrowLeft className="h-4 w-4" /> All industries
        </Link>
        <Reveal>
          <DisplayTitle className="break-words">{ind.title}</DisplayTitle>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-4 max-w-2xl text-lg font-semibold md:text-2xl">{ind.tagline}</p>
        </Reveal>
      </div>
    </MediaSection>
  )
}
