import { useContent } from '../content/ContentProvider'
import { useSeo } from '../lib/seo'
import { ServicesShowcase } from '../sections/what-we-do/ServicesShowcase'
import { CtaBand } from '../sections/shared/CtaBand'

export default function WhatWeDo() {
  const { services } = useContent()
  useSeo()
  // No services at all (all deleted in the editor): show nothing, as before
  if (!services.slides.length) return null
  return (
    <>
      <ServicesShowcase />
      <CtaBand />
    </>
  )
}
