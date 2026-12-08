import type { Project } from '../../content/types'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'

/** One portfolio piece: title, Task / Solution / Result cards, then the photo/video gallery. */
export function ProjectCaseStudy({ p }: { p: Project }) {
  return (
    <article id={p.id} className="scroll-mt-24 pb-20 md:pb-28">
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
  )
}
