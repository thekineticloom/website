import type { Industry } from '../../content/types'
import { Reveal } from '../../components/motion/Reveal'

/** Industry page: "What we do in …" glass panel with intro and highlight pills. */
export function IndustryOverview({ ind }: { ind: Industry }) {
  return (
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
  )
}
