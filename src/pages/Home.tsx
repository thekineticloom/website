import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router'
import { useRef } from 'react'
import { useContent } from '../content/ContentProvider'
import { MediaSection, Reveal } from '../components/Section'
import { MediaView } from '../components/MediaView'
import { Logo } from '../components/Logo'
import { CtaBand, SmartLink, Testimonials } from '../components/Blocks'
import { Arrow } from '../components/Icons'
import { useSeo } from '../lib/seo'
import { useIsMobile } from '../lib/hooks'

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
        <motion.div style={{ y: titleY, opacity: titleOpacity }} className="container-x pt-safe-header flex min-h-screen-safe flex-1 flex-col justify-center pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          <div>
            <Logo animate delay={0.15} className="mb-8 h-20 w-auto md:mb-10 md:h-28 [--logo-accent:currentColor] day:[--logo-accent:var(--color-cream)]" />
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
                <span key={i} className="inline-block overflow-hidden pr-[0.25em] align-bottom">
                  <motion.span
                    className="text-gradient-title inline-block"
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
            <motion.div
              className="mt-8 flex flex-wrap gap-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8, duration: 0.8, ease }}
            >
              <SmartLink href={hero.primaryCta.href} className="pill pill-solid">
                {hero.primaryCta.label}
              </SmartLink>
              <SmartLink href={hero.secondaryCta.href} className="pill">
                {hero.secondaryCta.label}
              </SmartLink>
            </motion.div>
          </div>

          {/* Pathways into each part of the site */}
          <motion.nav
            aria-label="Explore sections"
            className="mt-12 flex flex-wrap gap-2 md:mt-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1, duration: 0.8 }}
          >
            {home.pathways.map((p) => (
              <SmartLink key={p.href} href={p.href} className="pill text-xs md:text-sm">
                {p.title}
              </SmartLink>
            ))}
          </motion.nav>
        </motion.div>
        </div>
      </MediaSection>

      {/* ---------------- ABOUT + WHAT WE DO teaser ---------------- */}
      <MediaSection media={about.background} scrim="page" className="py-24 md:py-36" label="About">
        <div className="container-x grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <Reveal>
              <h2 className="label-wide">{services.heading}</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-10 text-xl leading-snug font-semibold md:text-3xl">{about.paragraphs[0]}</p>
            </Reveal>
            <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
              <Link to="/about" className="pill">
                About Us <Arrow />
              </Link>
              <Link to="/what-we-do" className="pill">
                What We Do <Arrow />
              </Link>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="relative aspect-[4/5] overflow-hidden rounded-2xl">
            <MediaView media={services.slides[1]?.media ?? services.background} />
          </Reveal>
        </div>
      </MediaSection>

      {/* ---------------- INDUSTRY STRIPS (Motorsport / Sample / Fitness from the design) ---------------- */}
      <MediaSection media={home.background} scrim="page" className="py-16 md:py-24" label="Industries">
        <div className="container-x">
          <Reveal>
            <h2 className="label-wide mb-10">{industries.heading}</h2>
          </Reveal>
        </div>
        <div className="flex flex-col gap-1">
          {industries.items.map((ind, i) => (
            <Reveal key={ind.slug} delay={i * 0.05}>
              <Link
                to={`/industries/${ind.slug}`}
                className="group relative block h-[38vh] min-h-56 overflow-hidden md:h-[42vh] md:rounded-xl"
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
