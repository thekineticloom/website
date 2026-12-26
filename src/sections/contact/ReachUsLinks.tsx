import { useContent } from '../../content/ContentProvider'
import { Instagram, Mail, WhatsApp } from '../../components/ui/Icons'
import { safeHref, whatsappUrl } from '../../lib/links'

/** Round email, Instagram and (once a number is set) WhatsApp buttons shown after the form. */
export function ReachUsLinks() {
  const { site } = useContent()
  return (
    <div className="mt-6 flex gap-3">
      <a
        href={`mailto:${site.email}?subject=${encodeURIComponent('Project enquiry')}`}
        className="inline-flex size-14 items-center justify-center rounded-full border border-[var(--line)] transition-colors duration-500 hover:bg-cream hover:text-navy"
        aria-label={`Email us at ${site.email}`}
        title={site.email}
      >
        <Mail className="h-6 w-6" />
      </a>
      <a
        href={safeHref(site.instagramUrl)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex size-14 items-center justify-center rounded-full border border-[var(--line)] transition-colors duration-500 hover:bg-cream hover:text-navy"
        aria-label={`Instagram ${site.instagramHandle}`}
        title={site.instagramHandle}
      >
        <Instagram className="h-6 w-6" />
      </a>
      {whatsappUrl(site.whatsapp) && (
        <a
          href={whatsappUrl(site.whatsapp)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex size-14 items-center justify-center rounded-full border border-[var(--line)] transition-colors duration-500 hover:bg-cream hover:text-navy"
          aria-label="WhatsApp us"
          title="WhatsApp us"
        >
          <WhatsApp className="h-6 w-6" />
        </a>
      )}
    </div>
  )
}
