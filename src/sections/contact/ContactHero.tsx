import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { Reveal } from '../../components/motion/Reveal'
import { DisplayTitle } from '../../components/ui/DisplayTitle'

/** Contact page: giant CONTACT title over the video. */
export function ContactHero() {
  const { contact } = useContent()
  return (
    <MediaSection media={contact.background} scrim="hero" priority label="Contact" className="flex min-h-[62dvh] items-center justify-center">
      <div className="container-x pt-safe-header pb-16 text-center">
        <Reveal>
          <DisplayTitle className="text-[clamp(2.9rem,14.5vw,11rem)]!">{contact.title}</DisplayTitle>
        </Reveal>
      </div>
    </MediaSection>
  )
}
