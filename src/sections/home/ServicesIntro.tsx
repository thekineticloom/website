import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow } from '../../components/ui/Icons'
import { TextLink } from '../../components/ui/TextLink'

/** Home "What we do": intro line, About/What We Do links. The right side stays empty on desktop. */
export function ServicesIntro() {
  const { services } = useContent()
  return (
    <div className="container-x grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
      <div>
        <Reveal>
          <h2 className="label-wide">{services.heading}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="statement mt-10">{services.intro}</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
          <TextLink href="/about">
            About Us <Arrow />
          </TextLink>
          <TextLink href="/what-we-do">
            What We Do <Arrow />
          </TextLink>
        </Reveal>
      </div>
    </div>
  )
}
