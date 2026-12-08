import { Link } from 'react-router'
import type { Industry } from '../../content/types'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { Arrow } from '../../components/ui/Icons'

/** Full-width link to the next industry page. */
export function NextIndustry({ next }: { next: Industry }) {
  return (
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
  )
}
