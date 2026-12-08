import { useParams } from 'react-router'
import { useContent } from '../content/ContentProvider'
import { PageBackdrop } from '../components/backgrounds/PageBackdrop'
import { useHashScroll } from '../lib/scroll'
import { useSeo } from '../lib/seo'
import { IndustryHero } from '../sections/industry-detail/IndustryHero'
import { IndustryOverview } from '../sections/industry-detail/IndustryOverview'
import { ProjectCaseStudy } from '../sections/industry-detail/ProjectCaseStudy'
import { NextIndustry } from '../sections/industry-detail/NextIndustry'
import { CtaBand } from '../sections/shared/CtaBand'
import NotFound from './NotFound'

export default function IndustryDetail() {
  const { slug } = useParams()
  const { industries } = useContent()
  const index = industries.items.findIndex((i) => i.slug === slug)
  const ind = industries.items[index]
  useSeo()
  // Deep links to a project: /industries/fitness#rock
  useHashScroll(400, slug)

  if (!ind) return <NotFound />
  const next = industries.items[(index + 1) % industries.items.length]

  return (
    <>
      <PageBackdrop media={ind.cover} />
      <IndustryHero ind={ind} />
      <IndustryOverview ind={ind} />
      {ind.projects.map((p) => (
        <ProjectCaseStudy key={p.id} p={p} />
      ))}
      {next && next.slug !== ind.slug && <NextIndustry next={next} />}
      <CtaBand />
    </>
  )
}
