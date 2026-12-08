import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { MediaSection, Reveal } from './Section'
import { MediaView } from './MediaView'
import { Arrow, Instagram, Mail } from './Icons'
import { usePrefersReducedMotion } from '../lib/hooks'
import type { Media } from '../content/types'

/** Only web, email and phone links are allowed (blocks script links pasted into the editor). */
export const safeHref = (href: string | undefined) => {
  const h = (href || '').trim()
  return /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(h) ? h : '#'
}

/** Internal paths use the client-side router; anything else is a normal link. */
export function SmartLink({ href: rawHref, className, children }: { href: string; className?: string; children: ReactNode }) {
  const href = safeHref(rawHref)
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    )
  }
  const external = /^https?:/.test(href)
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
    </a>
  )
}

/** Outline button with the same silver running light as the current page in the menu. */
export function RunPill({ href, delay = 0, children }: { href: string; delay?: number; children: ReactNode }) {
  return (
    <span className="relative inline-flex" style={{ ['--run-delay' as string]: `${delay}s` }}>
      <SmartLink href={href} className="pill run-pill relative h-11">
        {children}
        <svg className="run-line" aria-hidden="true">
          <rect className="tail" x="0" y="0" width="100%" height="100%" rx="22" pathLength={100} />
          <rect className="head" x="0" y="0" width="100%" height="100%" rx="22" pathLength={100} />
        </svg>
      </SmartLink>
    </span>
  )
}

/** Background photos that cross-fade every `seconds`, looping. One photo (or reduced motion) = still. */
function PhotoCarousel({ photos, seconds = 2 }: { photos: Media[]; seconds?: number }) {
  const reduce = usePrefersReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce || photos.length < 2) return
    const t = window.setInterval(() => setI((n) => (n + 1) % photos.length), seconds * 1000)
    return () => window.clearInterval(t)
  }, [reduce, photos.length, seconds])
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
      {photos.map((p, k) => (
        <img
          key={k}
          src={p.src}
          alt=""
          loading={k < 2 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className={`cta-photo absolute inset-0 h-full w-full object-cover ${k === i ? 'is-on' : ''}`}
          style={{ objectPosition: p.focus || '50% 50%' }}
        />
      ))}
    </div>
  )
}

export function CtaBand() {
  const { cta } = useContent()
  // Older published content still says "Contact Us": show the form button instead
  const primary = cta.primary.label.trim().toLowerCase() === 'contact us' ? { label: 'Fill our form', href: '/contact#form' } : cta.primary
  const photos = (cta.photos || []).filter((p) => p?.src && p.type === 'image')
  return (
    <MediaSection media={cta.background} scrim="page" className="py-24 md:py-36" label="Call to action">
      {photos.length > 1 && <PhotoCarousel photos={photos} />}
      <div className="container-x">
        <Reveal>
          <h2 className="label-wide">{cta.heading}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-3xl text-lg font-semibold md:text-2xl">{cta.body}</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-4">
          <RunPill href={primary.href}>{primary.label}</RunPill>
          <RunPill href={cta.secondary.href} delay={-2.5}>
            {cta.secondary.label}
          </RunPill>
        </Reveal>
      </div>
    </MediaSection>
  )
}

export function Testimonials() {
  const { testimonials } = useContent()
  // Sample reviews (name left as "Client name") are never shown: only real reviews added in /admin appear.
  const items = testimonials.items.filter((t) => t.quote.trim() && t.name.trim() && t.name.trim().toLowerCase() !== 'client name')
  const [i, setI] = useState(0)
  useEffect(() => {
    if (items.length < 2) return
    const t = window.setInterval(() => setI((n) => (n + 1) % items.length), 7000)
    return () => window.clearInterval(t)
  }, [items.length])
  if (!items.length) return null
  const cur = items[i % items.length]

  return (
    <MediaSection media={testimonials.background} scrim="page" className="py-24 md:py-32" label="Client reviews">
      <div className="container-x">
        <Reveal>
          <h2 className="label-wide">{testimonials.heading}</h2>
        </Reveal>
        <div className="relative mt-10 md:mt-14">
          {/* stacked-card look from the reference */}
          <div className="glass absolute inset-x-3 -bottom-4 h-full rounded-3xl opacity-60" aria-hidden="true" />
          <div className="glass absolute inset-x-6 -bottom-8 h-full rounded-3xl opacity-30" aria-hidden="true" />
          <div className="glass-strong relative min-h-64 overflow-hidden rounded-3xl p-5 md:p-8">
            <AnimatePresence mode="wait">
              <motion.figure
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.5 }}
                className="grid items-center gap-6 md:grid-cols-[14rem_1fr] md:gap-10"
              >
                <div className="relative aspect-[4/3] w-40 overflow-hidden rounded-xl md:w-56">
                  <MediaView media={cur.photo} />
                </div>
                <div>
                  <blockquote className="text-xl leading-snug font-semibold md:text-2xl">“{cur.quote}”</blockquote>
                  <figcaption className="muted mt-4 text-sm">
                    <span className="font-semibold">{cur.name}</span> · {cur.role}
                  </figcaption>
                  <Link to="/industries" className="mt-5 inline-flex min-h-11 items-center gap-2 text-lg font-semibold">
                    View Our Work <Arrow />
                  </Link>
                </div>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
        {items.length > 1 && (
          <div className="mt-14 flex gap-2" role="tablist" aria-label="Choose review">
            {items.map((_, n) => (
              <button
                key={n}
                role="tab"
                aria-selected={n === i}
                aria-label={`Review ${n + 1}`}
                onClick={() => setI(n)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span className={`block h-1.5 rounded-full bg-current transition-all ${n === i ? 'w-8' : 'w-3 opacity-40'}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </MediaSection>
  )
}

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
