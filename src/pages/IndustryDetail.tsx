import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useContent } from '../content/ContentProvider'
import { DisplayTitle, MediaSection, PageBackdrop, Reveal } from '../components/Section'
import { MediaView } from '../components/MediaView'
import { CtaBand } from '../components/Blocks'
import { Arrow, ArrowLeft } from '../components/Icons'
import { useSeo } from '../lib/seo'
import NotFound from './NotFound'

export default function IndustryDetail() {
  const { slug } = useParams()
  const { industries } = useContent()
  const index = industries.items.findIndex((i) => i.slug === slug)
  const ind = industries.items[index]
  const { hash } = useLocation()
  useSeo(ind?.title, ind?.intro, ind?.cover.type === 'image' ? ind.cover.src : ind?.cover.poster)

  // Deep links to a project: /industries/fitness#rock
  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' }), 400)
    return () => window.clearTimeout(t)
  }, [hash, slug])

  if (!ind) return <NotFound />
  const next = industries.items[(index + 1) % industries.items.length]

  return (
    <>
      <PageBackdrop media={ind.cover} />

      {/* Industry hero — big title over media, like the CONTACT / Task-Solution designs */}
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

      <section className="container-x py-20 md:py-28">
        <div className="glass grid gap-10 rounded-3xl p-6 md:grid-cols-[1fr_1.3fr] md:p-12">
          <Reveal>
            <h2 className="label-wide">What we do in {ind.title.toLowerCase()}</h2>
          </Reveal>
          <div>
            <Reveal delay={0.05}>
              <p className="text-lg leading-relaxed font-semibold md:text-2xl">{ind.intro}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="mt-8 flex flex-wrap gap-2">
                {ind.highlights.map((h) => (
                  <li key={h} className="pill pointer-events-none text-xs md:text-sm">
                    {h}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Portfolio pieces — Task / Solution / Result + media */}
      {ind.projects.map((p) => (
        <article key={p.id} id={p.id} className="scroll-mt-24 pb-20 md:pb-28">
          <div className="container-x">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
                <h2 className="h-display text-[clamp(2.5rem,7vw,6rem)]">{p.title}</h2>
                <p className="muted text-sm font-semibold tracking-widest uppercase">
                  {p.client} · {p.year}
                </p>
              </div>
            </Reveal>
          </div>

          <div className="container-x mt-10 grid gap-6 md:grid-cols-3">
            {(
              [
                ['Task', p.task],
                ['Solution', p.solution],
                ['Result', p.result],
              ] as const
            )
              .filter(([, v]) => v)
              .map(([label, text], i) => (
                <Reveal key={label} delay={i * 0.08} className="glass rounded-2xl p-6 md:p-8">
                  <h3 className="label-wide">{label}</h3>
                  <p className="mt-4 text-lg leading-snug font-semibold">{text}</p>
                </Reveal>
              ))}
          </div>

          {p.gallery.length > 0 && (
            <div className="mt-10 grid gap-1 md:grid-cols-2">
              {p.gallery.map((m, i) => (
                <Reveal key={i} className={`relative overflow-hidden ${i === 0 ? 'aspect-video md:col-span-2 md:aspect-[21/9]' : 'aspect-[4/3]'}`}>
                  <MediaView media={m} />
                </Reveal>
              ))}
            </div>
          )}
        </article>
      ))}

      {next && next.slug !== ind.slug && (
        <Link to={`/industries/${next.slug}`} className="group relative block">
          <MediaSection media={next.cover} scrim="card" className="py-20 text-white md:py-28" label={`Next: ${next.title}`}>
            <div className="container-x flex items-center justify-between gap-6">
              <div>
                <p className="label-wide text-white/80">Next industry</p>
                <p className="h-display mt-3 text-[clamp(2.25rem,7vw,6rem)]">{next.title}</p>
              </div>
              <span className="pill h-14 w-14 border-white/80 px-0 text-white transition-transform group-hover:translate-x-2">
                <Arrow />
              </span>
            </div>
          </MediaSection>
        </Link>
      )}
      <CtaBand />
    </>
  )
}
