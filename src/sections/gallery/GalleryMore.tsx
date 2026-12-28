import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow, Instagram } from '../../components/ui/Icons'
import { resolveLink } from '../../lib/links'
import { TextLink } from '../../components/ui/TextLink'

/** Bottom of the gallery page: "What do your customers never get to see?" with WhatsApp (or Contact us) and form buttons. */
export function GalleryMore() {
  const { gallery, site } = useContent()
  const primary = resolveLink(gallery.morePrimary, site)
  // Without a WhatsApp number both buttons would go to the contact page: show one
  const fellBack = primary !== gallery.morePrimary && primary.href === '/contact'
  const secondary = fellBack && gallery.moreSecondary.href.startsWith('/contact') ? { label: '', href: '' } : resolveLink(gallery.moreSecondary, site)
  return (
    <div className="mt-20 md:mt-28">
      <Reveal>
        <h2 className="label-wide">{gallery.moreHeading}</h2>
        <p className="statement mt-5 max-w-3xl">{gallery.moreBody}</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-x-8 gap-y-2 md:mt-10">
        {primary.label && (
          <TextLink href={primary.href}>
            {/instagram\.com/i.test(primary.href) && <Instagram className="h-4 w-4" />}
            {primary.label}
          </TextLink>
        )}
        {secondary.label && (
          <TextLink href={secondary.href}>
            {secondary.label} <Arrow />
          </TextLink>
        )}
      </Reveal>
    </div>
  )
}
