import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow, Instagram } from '../../components/ui/Icons'
import { resolveLink } from '../../lib/links'
import { RunPill } from '../../components/ui/RunPill'

/** Bottom of the gallery page: "Have a project in mind?" with WhatsApp (or Contact us) and form buttons. */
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
        <p className="mt-5 max-w-2xl text-lg leading-snug font-semibold md:text-2xl">{gallery.moreBody}</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3 md:mt-10">
        {primary.label && (
          <RunPill href={primary.href}>
            {/instagram\.com/i.test(primary.href) && <Instagram className="h-4 w-4" />}
            {primary.label}
          </RunPill>
        )}
        {secondary.label && (
          <RunPill href={secondary.href} delay={-2.5}>
            {secondary.label} <Arrow />
          </RunPill>
        )}
      </Reveal>
    </div>
  )
}
