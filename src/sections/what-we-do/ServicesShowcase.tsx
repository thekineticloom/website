import { useRef } from 'react'
import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { PageIntro } from '../../components/ui/PageIntro'
import { ServiceText } from './ServiceText'
import { ServiceSlides } from './ServiceSlides'
import { useServiceCarousel } from './useServiceCarousel'

/** What we do page: intro, then the services carousel (text panel + moving images, kept in sync). */
export function ServicesShowcase() {
  const { services } = useContent()
  const c = useServiceCarousel(services)
  const regionRef = useRef<HTMLDivElement>(null)
  if (!c.cur) return null

  return (
    <MediaSection media={services.background} scrim="page" priority label="What we do" className="min-h-screen-safe">
      <div className="container-x pt-safe-header pb-20 md:pb-28">
        <PageIntro kicker={services.kicker} heading={services.heading} intro={services.intro} />

        <div
          ref={regionRef}
          className="mt-12 grid grid-cols-[minmax(0,1fr)] items-start gap-8 md:mt-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-14"
          role="region"
          aria-roledescription="carousel"
          aria-label="Our services"
          onMouseEnter={() => c.setPaused(true)}
          onMouseLeave={() => c.setPaused(false)}
          onTouchStart={c.hold}
          onFocus={() => c.setPaused(true)}
          onBlur={(e) => !regionRef.current?.contains(e.relatedTarget as Node) && c.setPaused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') c.go(1)
            if (e.key === 'ArrowLeft') c.go(-1)
          }}
        >
          <ServiceText cur={c.cur} announce={c.paused} />
          <ServiceSlides c={c} />
        </div>
      </div>
    </MediaSection>
  )
}
