import { Link } from 'react-router'
import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow } from '../../components/ui/Icons'

/** Our work page: the three core industries as tall cards, media behind, title over. */
export function IndustryCards() {
  const { industries } = useContent()
  return (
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
  )
}
