import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { Reveal } from '../../components/motion/Reveal'
import { DisplayTitle } from '../../components/ui/DisplayTitle'

/** About page: full-screen video with the title and an editorial glass text box (paragraphs + stats). */
export function AboutHero() {
  const { about } = useContent()
  return (
    <MediaSection media={about.background} scrim="hero" priority full label="About us" className="flex items-end">
      <div className="container-x pt-safe-header w-full pb-[max(3rem,env(safe-area-inset-bottom))] md:pb-20">
        <Reveal>
          <p className="label-wide">{about.kicker}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <DisplayTitle className="mt-4 max-w-5xl text-[clamp(2.5rem,8vw,7rem)]!">{about.heading}</DisplayTitle>
        </Reveal>

        {/* Editorial text box over the looping video */}
        <Reveal delay={0.2} className="glass mt-10 max-w-3xl rounded-3xl p-6 md:mt-14 md:p-10">
          <div className="space-y-5 text-lg leading-relaxed md:text-xl">
            {about.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? 'font-semibold' : 'muted'}>
                {p}
              </p>
            ))}
          </div>
          {about.stats.length > 0 && (
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-[var(--glass-border)] pt-6">
              {about.stats.map((s) => (
                <div key={s.label}>
                  <dt className="muted order-2 text-xs md:text-sm">{s.label}</dt>
                  <dd className="font-display text-3xl md:text-5xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Reveal>
      </div>
    </MediaSection>
  )
}
