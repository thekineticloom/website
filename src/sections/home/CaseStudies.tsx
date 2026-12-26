import { useState } from 'react'
import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { FilmPlayer } from '../../components/ui/FilmPlayer'
import { completeCaseStudies } from '../../lib/complete'

/** Home "Case studies": problem, what we made, result. Hidden completely until one is filled in properly in /admin. */
export function CaseStudies() {
  const content = useContent()
  const [film, setFilm] = useState<{ title: string; film: string; poster?: string } | null>(null)
  const items = completeCaseStudies(content)
  if (!items.length) return null
  return (
    <section id="case-studies" className="container-x mt-28 scroll-mt-24 md:mt-36" aria-label={content.caseStudies.heading}>
      <Reveal>
        <h2 className="label-wide">{content.caseStudies.heading}</h2>
      </Reveal>
      <ul className="mt-8 grid gap-5 md:mt-10 md:grid-cols-2">
        {items.map((s, i) => (
          <li key={i}>
            <Reveal className="glass h-full overflow-hidden rounded-3xl">
              {s.photo?.src && (
                <div className="relative aspect-video">
                  <MediaView media={s.photo} />
                </div>
              )}
              <div className="p-6 md:p-8">
                <h3 className="text-xl font-semibold md:text-2xl">{s.business}</h3>
                <p className="mt-5 text-3xl leading-tight font-bold md:text-4xl">{s.result}</p>
                <p className="muted mt-1">{s.period}</p>
                <dl className="mt-6 space-y-4">
                  <div>
                    <dt className="text-sm font-semibold">The problem</dt>
                    <dd className="muted mt-1">{s.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold">What we made</dt>
                    <dd className="muted mt-1">{s.made}</dd>
                  </div>
                </dl>
                {s.film && (
                  <button type="button" className="pill mt-6" onClick={() => setFilm({ title: s.business, film: s.film, poster: s.photo?.type === 'image' ? s.photo.src : s.photo?.poster })}>
                    Watch the film
                  </button>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
      {film && <FilmPlayer {...film} onClose={() => setFilm(null)} />}
    </section>
  )
}
