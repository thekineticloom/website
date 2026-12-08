import { motion } from 'motion/react'
import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { ease } from '../../components/motion/ease'
import { useHeroParallax } from '../../components/motion/useHeroParallax'

/** Home hero: full-screen video, title words rise in one by one, text drifts/fades on scroll. */
export function HeroSection() {
  const { hero } = useContent()
  const { ref, y, opacity } = useHeroParallax()
  const words = hero.titleMain.split(' ')

  return (
    <MediaSection media={hero.background} scrim="hero" priority full label="Intro" className="flex flex-col">
      <div ref={ref} className="flex flex-1 flex-col">
        <motion.div style={{ y, opacity }} className="hero-copy container-x pt-safe-header flex min-h-screen-safe flex-1 flex-col justify-center pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          <div>
            <motion.p
              className="label-wide"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.8, ease }}
            >
              {hero.titleTop}
            </motion.p>
            <h1 className="mt-2 font-wide text-[clamp(2.6rem,12vw,4.5rem)] md:text-[7.3vw] 2xl:text-[8.5rem] leading-[0.95] tracking-[-0.02em] uppercase" aria-label={`${hero.titleTop} ${hero.titleMain}`}>
              {words.map((w, i) => (
                <span key={i} className="inline-block pr-[0.25em] align-bottom [clip-path:inset(-50%_-30%_-8%_-30%)]">
                  <motion.span
                    className="text-pop inline-block"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ delay: 1.2 + i * 0.12, duration: 1, ease }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p
              className="mt-6 max-w-xl text-lg font-medium md:text-xl"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.8, ease }}
            >
              {hero.subtitle}
            </motion.p>
          </div>
        </motion.div>
      </div>
    </MediaSection>
  )
}
