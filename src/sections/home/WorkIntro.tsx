import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow } from '../../components/ui/Icons'
import { TextLink } from '../../components/ui/TextLink'

/** Home "What we've done": heading, intro line and the "View work" link. */
export function WorkIntro() {
  const { work } = useContent()
  return (
    <div className="container-x mt-28 md:mt-36">
      <Reveal className="max-w-3xl">
        <h2 className="label-wide">{work.heading}</h2>
        <p className="statement mt-5">{work.intro}</p>
      </Reveal>
      {work.button.label && (
        <Reveal delay={0.1} className="mt-8 md:mt-10">
          <TextLink href={work.button.href}>
            {work.button.label} <Arrow />
          </TextLink>
        </Reveal>
      )}
    </div>
  )
}
