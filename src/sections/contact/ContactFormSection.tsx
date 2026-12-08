import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { Reveal } from '../../components/motion/Reveal'
import { ContactForm } from './ContactForm'
import { ReachUsLinks } from './ReachUsLinks'

/** Navy block from the design (a navy-tinted scrim over the media, not a flat colour): heading, form, then other ways to reach us. */
export function ContactFormSection() {
  const { contact } = useContent()
  return (
    <MediaSection id="form" media={contact.background} scrim="navy" className="scroll-mt-4 py-20 text-white md:py-28" label="Get in touch">
      <div className="container-x max-w-4xl">
        <Reveal>
          <h2 className="font-wide text-3xl md:text-5xl">{contact.heading}</h2>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="mt-6 max-w-xl text-lg text-white/85">{contact.body}</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-12 block">
          <ContactForm />
        </Reveal>

        {/* Other ways to reach us, after the form */}
        <Reveal delay={0.05} className="mt-16 block">
          <p className="max-w-xl text-lg text-white/85">{contact.afterForm}</p>
          <ReachUsLinks />
        </Reveal>
      </div>
    </MediaSection>
  )
}
