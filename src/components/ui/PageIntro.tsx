import { Reveal } from '../motion/Reveal'
import { DisplayTitle } from './DisplayTitle'

/** Kicker + big title + intro line that opens the What we do, Our work and Process pages. */
export function PageIntro({ kicker, heading, intro, titleClassName = '' }: { kicker: string; heading: string; intro: string; titleClassName?: string }) {
  return (
    <>
      <Reveal>
        <p className="label-wide">{kicker}</p>
      </Reveal>
      <Reveal delay={0.05}>
        <DisplayTitle className={['mt-4', titleClassName, 'text-[clamp(2.5rem,8vw,7rem)]!'].filter(Boolean).join(' ')}>{heading}</DisplayTitle>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="muted mt-6 max-w-2xl text-lg md:text-xl">{intro}</p>
      </Reveal>
    </>
  )
}
