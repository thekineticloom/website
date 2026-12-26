import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { Unveil } from '../../components/motion/Unveil'
import { Arrow } from '../../components/ui/Icons'
import { RunPill } from '../../components/ui/RunPill'

/** Home "What we do": intro line, About/What We Do running-light buttons, photo on desktop. */
export function ServicesIntro() {
  const { about, services } = useContent()
  return (
    <div className="container-x grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
      <div>
        <Reveal>
          <h2 className="label-wide">{services.heading}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="statement mt-10">{about.paragraphs[0]}</p>
          <p className="muted mt-5 text-lg md:text-xl">{services.intro}</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
          <RunPill href="/about">
            About Us <Arrow />
          </RunPill>
          <RunPill href="/what-we-do" delay={-2.5}>
            What We Do <Arrow />
          </RunPill>
        </Reveal>
      </div>
      <Unveil delay={0.15} className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl md:block">
        <MediaView media={services.slides[1]?.media ?? services.background} />
      </Unveil>
    </div>
  )
}
