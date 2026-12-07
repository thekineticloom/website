import { Link } from 'react-router'
import { useContent } from '../content/ContentProvider'
import { DisplayTitle, PageBackdrop, Reveal } from '../components/Section'
import { MediaView } from '../components/MediaView'
import { CtaBand } from '../components/Blocks'
import { Arrow } from '../components/Icons'
import { useSeo } from '../lib/seo'

export default function Industries() {
  const { industries } = useContent()
  useSeo(industries.kicker, industries.intro)
  const featured = industries.items.flatMap((ind) => ind.projects.filter((p) => p.featured).map((p) => ({ ...p, industry: ind })))

  return (
    <>
      <PageBackdrop media={industries.background} />
      <div className="container-x pt-safe-header pb-20 md:pb-28">
        <Reveal>
          <p className="label-wide">{industries.kicker}</p>
        </Reveal>
        <Reveal delay={0.05}>
          <DisplayTitle className="mt-4 text-[clamp(2.5rem,8vw,7rem)]!">{industries.heading}</DisplayTitle>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="muted mt-6 max-w-2xl text-lg md:text-xl">{industries.intro}</p>
        </Reveal>

        {/* The three core industries — media behind, title over */}
        <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
          {industries.items.map((ind, i) => (
            <Reveal key={ind.slug} delay={i * 0.08}>
              <Link
                to={`/industries/${ind.slug}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl p-6 text-white md:aspect-[3/4]"
              >
                <MediaView media={ind.cover} className="transition-transform duration-[1.2s] ease-[var(--ease-loom)] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
                <div className="relative">
                  <h2 className="h-display text-[clamp(1.9rem,8vw,2.75rem)] md:text-[clamp(1.6rem,2.35vw,2.75rem)]">{ind.title}</h2>
                  <p className="mt-2 max-w-xs text-sm text-white/85">{ind.tagline}</p>
                  <span className="pill mt-5 border-white/80 text-white group-hover:bg-white group-hover:text-black">
                    Explore <Arrow />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Selected work grid (Power Shift / Fuse / Rock ... from the Our Work design) */}
        {featured.length > 0 && (
          <>
            <Reveal>
              <h2 className="label-wide mt-24 mb-8 md:mt-32">{industries.workHeading}</h2>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:gap-6">
              {featured.map((p, i) => (
                <Reveal key={`${p.industry.slug}-${p.id}`} delay={(i % 2) * 0.08}>
                  <Link
                    to={`/industries/${p.industry.slug}#${p.id}`}
                    className="group relative flex aspect-[2.6/1] min-h-44 items-center overflow-hidden rounded-2xl px-6 text-white md:px-10"
                  >
                    <MediaView media={p.cover} className="transition-transform duration-[1.2s] ease-[var(--ease-loom)] group-hover:scale-105" />
                    <div className="scrim-card absolute inset-0" />
                    <div className="relative">
                      <p className="text-xs font-semibold tracking-widest text-white/80 uppercase">{p.industry.title}</p>
                      <h3 className="h-display mt-1 text-[clamp(2rem,5vw,4rem)]">{p.title}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
      <CtaBand />
    </>
  )
}
