import { Link } from 'react-router'
import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Instagram, Mail, WhatsApp } from '../../components/ui/Icons'
import { safeHref, whatsappUrl } from '../../lib/links'

/** Site footer on every page: "Reach us at" WhatsApp (once set) + email + Instagram, giant TKL monogram, copyright + Privacy Policy. */
export function Footer() {
  const { footer, site } = useContent()
  return (
    <section aria-label="Footer" className="relative isolate overflow-hidden bg-[#212121] text-white">
      {/* Signature TKL monogram: navy → beige gradient fading into black, as on the invoices */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-[5] -translate-x-1/2 -translate-y-1/2 font-display text-[44vw] leading-none tracking-tighter whitespace-nowrap select-none md:top-auto md:-right-[4vw] md:-bottom-[6vw] md:left-auto md:translate-x-0 md:translate-y-0 md:text-[30vw]"
        style={{
          background: 'linear-gradient(115deg, #1d3f99 0%, #6f7fa8 35%, #ffefd3 70%, rgba(255,239,211,0) 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          opacity: 0.16,
          WebkitMaskImage: 'linear-gradient(180deg, #000 30%, transparent 95%)',
          maskImage: 'linear-gradient(180deg, #000 30%, transparent 95%)',
        }}
      >
        TKL
      </div>
      <footer className="container-x relative pt-20 pb-[max(2rem,env(safe-area-inset-bottom))] md:pt-28">
        <Reveal>
          <h2 className="font-wide text-lg md:text-2xl">{footer.heading}</h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-10 md:mt-16">
          <p className="label-wide text-white/80">Reach us at</p>
          <ul className="mt-6 grid gap-4 text-lg md:text-2xl">
            {whatsappUrl(site.whatsapp) && (
              <li>
                <a href={whatsappUrl(site.whatsapp)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-3 hover:opacity-80">
                  <WhatsApp className="h-6 w-6 shrink-0 md:h-7 md:w-7" />
                  <span aria-hidden="true">-</span>
                  <span>WhatsApp us</span>
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center gap-3 break-all hover:opacity-80">
                <Mail className="h-6 w-6 shrink-0 md:h-7 md:w-7" />
                <span aria-hidden="true">-</span>
                <span>{site.email}</span>
              </a>
            </li>
            <li>
              <a href={safeHref(site.instagramUrl)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-3 hover:opacity-80">
                <Instagram className="h-6 w-6 shrink-0 md:h-7 md:w-7" />
                <span aria-hidden="true">-</span>
                <span>{site.instagramHandle}</span>
              </a>
            </li>
          </ul>
        </Reveal>
        <div className="mt-16 flex flex-col-reverse gap-6 md:mt-24 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="footer-mirage text-sm font-semibold md:text-base">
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
