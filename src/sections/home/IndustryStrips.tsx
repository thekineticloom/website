import { Link } from 'react-router'
import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow } from '../../components/ui/Icons'

/** Home "Who we move": one full-width media strip per industry (the work grid), then "View All Work". */
export function IndustryStrips() {
  const { industries } = useContent()
  return (
    <>
      <div className="container-x mt-28 md:mt-36">
        <Reveal className="mb-8 max-w-2xl md:mb-10">
          <h2 className="label-wide">{industries.heading}</h2>
          <p className="mt-5 text-lg leading-snug font-semibold md:text-2xl">{industries.intro}</p>
        </Reveal>
      </div>
      <div className="container-x flex flex-col gap-3 md:max-w-none md:gap-1 md:px-0">
        {industries.items.map((ind, i) => (
          <Reveal key={ind.slug} delay={i * 0.05}>
            <Link
              to={`/industries/${ind.slug}`}
              className="group relative block h-[34vh] min-h-56 overflow-hidden rounded-2xl md:h-[42vh] md:rounded-xl"
            >
              <MediaView media={ind.cover} className="transition-transform duration-[1.2s] ease-[var(--ease-loom)] group-hover:scale-105" />
              <div className="scrim-card absolute inset-0" />
              <div className="container-x relative flex h-full items-center justify-between text-white">
                <h3 className="h-display text-[clamp(2.25rem,8vw,6.5rem)]">{ind.title}</h3>
                <span className="pill hidden border-white/80 text-white md:inline-flex">
                  View work <Arrow />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      <div className="mt-12 flex justify-center">
        <Link to="/industries" className="pill">
          View All Work
        </Link>
      </div>
    </>
  )
}
