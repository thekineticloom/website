import { Link } from 'react-router'
import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'

/** Our work page: grid of projects marked "featured" in the editor (Power Shift / Fuse / Rock ...). */
export function FeaturedWork() {
  const { industries } = useContent()
  const featured = industries.items.flatMap((ind) => ind.projects.filter((p) => p.featured).map((p) => ({ ...p, industry: ind })))
  if (!featured.length) return null
  return (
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
  )
}
