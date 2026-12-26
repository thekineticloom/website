import { useContent } from '../content/ContentProvider'
import { PageBackdrop } from '../components/backgrounds/PageBackdrop'
import { PageIntro } from '../components/ui/PageIntro'
import { useScrollSpy } from '../lib/scroll'
import { useSeo } from '../lib/seo'
import { ProcessStageBar } from '../sections/process/ProcessStageBar'
import { ProcessSteps } from '../sections/process/ProcessSteps'
import { CtaBand } from '../sections/shared/CtaBand'

export default function Process() {
  const { process } = useContent()
  useSeo()
  const steps = process.steps
  const { active, register, jump } = useScrollSpy(steps.length)

  return (
    <>
      <PageBackdrop media={process.background} />
      <div className="container-x pt-safe-header pb-10">
        <PageIntro kicker={process.kicker} heading={process.heading} intro={process.intro} titleClassName="max-w-5xl" />
      </div>
      {/* The wrapper lets the sticky bar leave with the last stage, before the contact band */}
      <div>
        <ProcessStageBar steps={steps} active={active} onJump={jump} />
        <ProcessSteps steps={steps} active={active} register={register} />
      </div>
      <CtaBand />
    </>
  )
}
