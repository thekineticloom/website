import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router'
import { useRef } from 'react'
import type React from 'react'
import { useContent } from '../content/ContentProvider'
import { MediaSection, Reveal } from '../components/Section'
import { MediaView } from '../components/MediaView'
import { CtaBand, Testimonials } from '../components/Blocks'
import { Arrow } from '../components/Icons'
import { useSeo } from '../lib/seo'
import { useIsMobile } from '../lib/hooks'

/** Outline button with the same silver running light as the current page in the menu. */
function RunPill({ to, delay = 0, children }: { to: string; delay?: number; children: React.ReactNode }) {
  return (
    <Link to={to} className="pill run-pill relative h-11" style={{ ['--run-delay' as string]: `${delay}s` }}>
      {children}
      <svg className="run-line" aria-hidden="true">
        <rect className="tail" x="0" y="0" width="100%" height="100%" rx="22" pathLength={100} />
        <rect className="head" x="0" y="0" width="100%" height="100%" rx="22" pathLength={100} />
      </svg>
    </Link>
  )
}

const ease = [0.22, 1, 0.36, 1] as const

export default function Home() {
  const { hero, home, about, services, industries, process } = useContent()
  useSeo()
  const reduce = useReducedMotion()
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const isMobile = useIsMobile()
  // Whole hero block moves together (no sliding over the buttons); no slide at all on phones.
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', reduce || isMobile ? '0%' : '18%'])
  const titleOpacity = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0])

  const words = hero.titleMain.split(' ')

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <MediaSection media={hero.background} scrim="hero" priority full label="Intro" className="flex flex-col">
        <div ref={heroRef} className="flex flex-1 flex-col">
        <motion.div style={{ y: titleY, opacity: titleOpacity }} className="hero-copy container-x pt-safe-header flex min-h-screen-safe flex-1 flex-col justify-center pb-[max(2.5rem,env(safe-area-inset-bottom))]">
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

      {/* ---------------- WHAT WE DO + WHO WE MOVE: one shared, pinned video background ---------------- */}
      <MediaSection media={home.background} scrim="deep" sticky className="pt-28 pb-16 md:pt-36 md:pb-24" label="What we do and who we move">
        <div className="container-x grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <Reveal>
              <h2 className="label-wide">{services.heading}</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-10 text-xl leading-snug font-semibold md:text-3xl">{about.paragraphs[0]}</p>
            </Reveal>
            <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
              <RunPill to="/about">
                About Us <Arrow />
              </RunPill>
              <RunPill to="/what-we-do" delay={-2.5}>
                What We Do <Arrow />
              </RunPill>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl md:block">
            <MediaView media={services.slides[1]?.media ?? services.background} />
          </Reveal>
        </div>

        {/* ---------------- INDUSTRY STRIPS (Motorsport / Sample / Fitness from the design) ---------------- */}
        <div className="container-x mt-28 md:mt-36">
          <Reveal className="mb-8 max-w-2xl md:mb-10">
            <h2 className="label-wide">{industries.heading}</h2>
            <p className="mt-5 text-lg leading-snug font-semibold md:text-2xl">{industries.intro}</p>
          </Reveal>
        </div>
        <div className="container-x flex flex-col gap-3 md:max-w-none md:gap-1 md:px-0">
          {industries.items.map((ind, i) => (
            <Reveal key={ind.slug} delay={i * 0.05}>
              <Link
                to={`/industries/${ind.slug}`}
                className="group relative block h-[34vh] min-h-56 overflow-hidden rounded-2xl md:h-[42vh] md:rounded-xl"
              >
                <MediaView media={ind.cover} className="transition-transform duration-[1.2s] ease-[var(--ease-loom)] group-hover:scale-105" />
                <div className="scrim-card absolute inset-0" />
                <div className="container-x relative flex h-full items-center justify-between text-white">
                  <h3 className="h-display text-[clamp(2.25rem,8vw,6.5rem)]">{ind.title}</h3>
                  <span className="pill hidden border-white/80 text-white md:inline-flex">
                    View work <Arrow />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Link to="/industries" className="pill">
            View All Work
          </Link>
        </div>

        {/* process teaser: the dotted line from the design, turned into the five stage icons */}
        <div className="container-x mt-20">
          <Link to="/process" className="group block" aria-label="See our process">
            <div className="flex items-center gap-2 md:gap-4">
              {process.steps.map((s, i) => (
                <div key={s.id} className="flex flex-1 items-center gap-2 md:gap-4">
                  <span className="h-px flex-1 bg-current opacity-70" />
                  <span
                    className="h-2 w-2 rounded-full bg-current transition-transform duration-500 group-hover:scale-150"
                    style={{ transitionDelay: `${i * 60}ms` }}
                  />
                </div>
              ))}
            </div>
          </Link>
        </div>
      </MediaSection>

      <Testimonials />
      <CtaBand />
    </>
  )
}
