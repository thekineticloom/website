import { useHashScroll } from '../lib/scroll'
import { useSeo } from '../lib/seo'
import { ContactHero } from '../sections/contact/ContactHero'
import { ContactFormSection } from '../sections/contact/ContactFormSection'

export default function Contact() {
  useSeo()
  // "Fill our form" buttons link to /contact#form: jump straight to the form
  useHashScroll(450, undefined, '#form')
  return (
    <>
      <ContactHero />
      <ContactFormSection />
    </>
  )
}
