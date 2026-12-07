import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { MediaSection, Reveal } from './Section'
import { MediaView } from './MediaView'
import { CopyButton } from './EmailCopy'
import { Arrow } from './Icons'

/** Internal paths use the client-side router; anything else is a normal link. */
export function SmartLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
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

export function CtaBand() {
  const { cta } = useContent()
  return (
    <MediaSection media={cta.background} scrim="page" className="py-24 md:py-36" label="Call to action">
      <div className="container-x">
        <Reveal>
          <h2 className="label-wide">{cta.heading}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-3xl text-lg font-semibold md:text-2xl">{cta.body}</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-4">
          <SmartLink href={cta.primary.href} className="pill">
            {cta.primary.label}
          </SmartLink>
          <SmartLink href={cta.secondary.href} className="pill">
            {cta.secondary.label}
          </SmartLink>
        </Reveal>
      </div>
    </MediaSection>
  )
}

export function Testimonials() {
  const { testimonials } = useContent()
  const items = testimonials.items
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
    <MediaSection media={footer.background} scrim="navy" className="text-white" label="Footer">
      {/* Signature TKL monogram: navy → beige gradient fading into black, as on the invoices */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[4vw] -bottom-[6vw] -z-[5] font-display text-[38vw] leading-none tracking-tighter select-none md:text-[30vw]"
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
        <Reveal delay={0.1}>
          <a
            href={`mailto:${site.email}`}
            className="mt-10 block font-display text-[clamp(1.35rem,6.2vw,5.5rem)] leading-none break-all md:mt-16"
            style={{
              backgroundImage: 'linear-gradient(90deg, #ffffff 0%, #e8e2da 40%, #a89480 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {site.email}
          </a>
        </Reveal>
        <div className="mt-8">
          <CopyButton text={site.email} className="border-white/80 text-white hover:bg-white hover:text-navy" />
        </div>
        <div className="mt-16 flex flex-col-reverse gap-8 md:mt-24 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-4 h-px w-56 bg-white/70" />
            <p className="text-sm font-semibold md:text-base">
              © {new Date().getFullYear()} {footer.copyright}
            </p>
          </div>
          <nav className="flex flex-wrap gap-3" aria-label="Footer">
            <Link to="/contact" className="pill border-white/90 text-white hover:bg-white hover:text-navy">
              Contact Us
            </Link>
            <Link to="/industries" className="pill border-white/90 text-white hover:bg-white hover:text-navy">
              Our Work
            </Link>
            <a href={site.instagramUrl} target="_blank" rel="noreferrer" className="pill border-white/90 text-white hover:bg-white hover:text-navy">
              {site.instagramHandle}
            </a>
            {site.clientPortalUrl && (
              <a href={site.clientPortalUrl} className="pill border-white/90 text-white hover:bg-white hover:text-navy">
                Client login
              </a>
            )}
          </nav>
        </div>
      </footer>
    </MediaSection>
  )
}
