import { motion, type MotionStyle } from 'motion/react'
import { useContent, useContentState } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { ease } from '../../components/motion/ease'
import { useHeroParallax } from '../../components/motion/useHeroParallax'
import { Arrow } from '../../components/ui/Icons'
import { SmartLink } from '../../components/ui/SmartLink'
import { resolveLink } from '../../lib/links'

const THREADS = 9

/** Home hero: full-screen video revealed by angled steel plates sliding apart, brand name rises in word by word, then the headline (h1) and two buttons. Text drifts/fades on scroll. */
export function HeroSection() {
  const { hero, site } = useContent()
  const { ready } = useContentState()
  const { ref, y, opacity } = useHeroParallax()
  const words = hero.titleMain.split(' ')
  // An empty label in /admin hides that button
  const buttons = [hero.primaryCta, hero.secondaryCta].filter((b) => b.label.trim()).map((b) => resolveLink(b, site))

  return (
    <MediaSection media={hero.background} scrim="hero" priority full label="Intro" className="flex flex-col">
      {/* Extra shade behind the text: all over on phones, from the left on desktop, so bright footage can pass behind it */}
      <div className="absolute inset-0 -z-10 bg-black/35 md:bg-transparent md:bg-gradient-to-r md:from-black/50 md:via-black/40 md:to-black/20" aria-hidden="true" />
      {ready && (
        <div className="threads pointer-events-none absolute -z-10 flex" aria-hidden="true">
          {Array.from({ length: THREADS }, (_, i) => (
            <span key={i} className="thread" style={{ animationDelay: `${0.1 + Math.abs(i - (THREADS - 1) / 2) * 0.06}s` }} />
          ))}
        </div>
      )}
      <div ref={ref} className="flex flex-1 flex-col">
        <motion.div style={{ y }} className="container-x pt-safe-header flex min-h-screen-safe flex-1 flex-col justify-center pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          <motion.div style={{ opacity }}>
            <motion.p
              className="label-wide"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.8, ease }}
            >
              {hero.titleTop}
            </motion.p>
            <p className="mt-2 font-title text-[clamp(3.4rem,21vw,8rem)] leading-[0.92] tracking-[-0.04em]! md:text-[12.5vw] 2xl:text-[12rem]">
              {words.map((w, i) => (
                <span key={i} className="inline-block pr-[0.25em] align-bottom [clip-path:inset(-50%_-30%_-8%_-30%)]">
                  <motion.span
                    className="inline-block"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ delay: 1.2 + i * 0.12, duration: 1, ease }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </p>
            <motion.h1
              className="mt-6 max-w-3xl text-[clamp(1.55rem,7vw,2.1rem)] leading-[1.12] font-title font-semibold tracking-[-0.025em] text-balance md:mt-8 md:text-4xl xl:text-5xl"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.8, ease }}
            >
              {hero.subtitle}
            </motion.h1>
          </motion.div>
          {/* A faded parent stops the glass from blurring the film behind it, so each button fades itself */}
          <motion.div style={{ '--fade': opacity } as MotionStyle}>
            {buttons.length > 0 && (
              <motion.div
                className="mt-7 flex flex-wrap gap-3 md:mt-9"
                initial={{ '--enter': 0, y: 12 }}
                animate={{ '--enter': 1, y: 0 }}
                transition={{ delay: 1.75, duration: 0.8, ease }}
              >
                {buttons.map((b, i) => (
                  <SmartLink key={i} href={b.href} className={`pill px-6 opacity-[calc(var(--enter)*var(--fade))] transition-colors ${i === 0 ? 'pill-glass' : ''}`}>
                    {b.label} {i === 0 && <Arrow className="h-4 w-4" />}
                  </SmartLink>
                ))}
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </MediaSection>
  )
}
