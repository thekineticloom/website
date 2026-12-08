import { useSeo } from '../lib/seo'
import { AboutHero } from '../sections/about/AboutHero'
import { CtaBand } from '../sections/shared/CtaBand'

export default function About() {
  useSeo()
  return (
    <>
      <AboutHero />
      <CtaBand />
    </>
  )
}
