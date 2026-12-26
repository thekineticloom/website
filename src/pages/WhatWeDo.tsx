import { useContent } from '../content/ContentProvider'
import { useHashScroll } from '../lib/scroll'
import { useSeo } from '../lib/seo'
import { ServicesShowcase } from '../sections/what-we-do/ServicesShowcase'
import { Packages } from '../sections/what-we-do/Packages'
import { CtaBand } from '../sections/shared/CtaBand'

export default function WhatWeDo() {
  const { services } = useContent()
  useSeo()
  // The menu's "Packages" link opens /what-we-do#packages
  useHashScroll(450)
  // No services at all (all deleted in the editor): show nothing, as before
  if (!services.slides.length) return null
  return (
    <>
      <ServicesShowcase />
      <Packages />
      <CtaBand />
    </>
  )
}
