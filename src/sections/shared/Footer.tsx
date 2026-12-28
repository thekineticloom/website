import { Link } from 'react-router'
import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Instagram, Mail, WhatsApp } from '../../components/ui/Icons'
import { safeHref, whatsappUrl } from '../../lib/links'

/** Site footer on every page: "Reach us at" WhatsApp (once set) + email + Instagram, steel plates pattern, copyright + Privacy Policy. */
export function Footer() {
  const { footer, site } = useContent()
  return (
    <section aria-label="Footer" className="relative isolate overflow-hidden bg-ink text-[var(--fg)]">
      {/* Brand pattern on the right: angled steel plates */}
      <div aria-hidden="true" className="plates pointer-events-none absolute inset-y-0 right-0 -z-[5] w-3/4 opacity-60 md:w-1/2 md:opacity-100" />
      <footer className="container-x relative pt-20 pb-[max(2rem,env(safe-area-inset-bottom))] md:pt-28">
        <Reveal>
          <h2 className="font-title text-2xl md:text-4xl">{footer.heading}</h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-10 md:mt-16">
          <p className="label-wide">Reach us at</p>
          <ul className="mt-6 grid gap-4 text-lg md:text-2xl">
            {whatsappUrl(site.whatsapp) && (
              <li>
                <a href={whatsappUrl(site.whatsapp)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-3 hover:opacity-80">
                  <WhatsApp className="h-6 w-6 shrink-0 md:h-7 md:w-7" />
                                    <span>WhatsApp us</span>
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center gap-3 break-all hover:opacity-80">
                <Mail className="h-6 w-6 shrink-0 md:h-7 md:w-7" />
                                <span>{site.email}</span>
              </a>
            </li>
            <li>
              <a href={safeHref(site.instagramUrl)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-3 hover:opacity-80">
                <Instagram className="h-6 w-6 shrink-0 md:h-7 md:w-7" />
                                <span>{site.instagramHandle}</span>
              </a>
            </li>
          </ul>
        </Reveal>
        <div className="mt-16 flex flex-col-reverse gap-6 md:mt-24 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="muted text-sm md:text-base">
              © {new Date().getFullYear()} {footer.copyright}{' '}
              <span aria-hidden="true">·</span>{' '}
              <Link to="/privacy" className="py-3 hover:underline hover:underline-offset-4">
                Privacy Policy
              </Link>
            </p>
          </div>
          {site.clientPortalUrl && (
            <a href={safeHref(site.clientPortalUrl)} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:opacity-80">
              Client login
            </a>
          )}
        </div>
      </footer>
    </section>
  )
}
