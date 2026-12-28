import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { PhotoCarousel } from '../../components/backgrounds/PhotoCarousel'
import { Reveal } from '../../components/motion/Reveal'
import { resolveLink } from '../../lib/links'
import { RunPill } from '../../components/ui/RunPill'
import { SmartLink } from '../../components/ui/SmartLink'

/** "When should we film first?" band at the end of most pages, over a cross-fading photo carousel. */
export function CtaBand() {
  const { cta, site } = useContent()
  // Older published content still says "Contact Us": show the form button instead
  const primary = cta.primary.label.trim().toLowerCase() === 'contact us' ? { label: 'Plan your first shoot', href: '/contact#form' } : resolveLink(cta.primary, site)
  const secondary = resolveLink(cta.secondary, site)
  const photos = (cta.photos || []).filter((p) => p?.src && p.type === 'image')
  return (
    <MediaSection media={cta.background} scrim="page" className="py-24 md:py-36" label="Call to action">
      {photos.length > 1 && <PhotoCarousel photos={photos} />}
      <div className="container-x">
        <Reveal>
          <h2 className="label-wide">{cta.heading}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="statement mt-6 max-w-3xl">{cta.body}</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-4">
          <SmartLink href={primary.href} className="pill pill-glass">
            {primary.label}
          </SmartLink>
          <RunPill href={secondary.href} delay={-2.5}>
            {secondary.label}
          </RunPill>
        </Reveal>
      </div>
    </MediaSection>
  )
}
