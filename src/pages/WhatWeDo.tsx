import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { DisplayTitle, MediaSection, Reveal } from '../components/Section'
import { MediaView } from '../components/MediaView'
import { CtaBand } from '../components/Blocks'
import { Arrow, ArrowLeft } from '../components/Icons'
import { useDocumentVisible } from '../lib/hooks'
import { useSeo } from '../lib/seo'

const ease = [0.22, 1, 0.36, 1] as const

export default function WhatWeDo() {
  const { services } = useContent()
  useSeo(services.kicker, services.intro)
  const slides = services.slides
  const n = slides.length
  const [[index, dir], setIndex] = useState<[number, number]>([0, 1])
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const visible = useDocumentVisible()
  const regionRef = useRef<HTMLDivElement>(null)
  const cur = slides[((index % n) + n) % n]

  const go = useCallback((d: number) => setIndex(([i]) => [(i + d + n) % n, d]), [n])
  const goTo = (i: number) => setIndex(([c]) => [i, i > c ? 1 : -1])

  // Auto-advance (pauses on hover/focus, when the tab is hidden, and for reduced-motion users)
  useEffect(() => {
    if (paused || reduce || !visible || n < 2) return
    const t = window.setTimeout(() => go(1), Math.max(2, services.slideSeconds) * 1000)
    return () => window.clearTimeout(t)
  }, [index, paused, reduce, visible, n, go, services.slideSeconds])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2
    if (swipe < -60) go(1)
    else if (swipe > 60) go(-1)
  }

  if (!cur) return null

  return (
    <>
      <MediaSection media={services.background} scrim="page" priority label="What we do" className="min-h-screen-safe">
        <div className="container-x pt-safe-header pb-20 md:pb-28">
          <Reveal>
            <p className="label-wide">{services.kicker}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <DisplayTitle className="mt-4 text-[clamp(2.5rem,8vw,7rem)]!">{services.heading}</DisplayTitle>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="muted mt-6 max-w-2xl text-lg md:text-xl">{services.intro}</p>
          </Reveal>

          <div
            ref={regionRef}
            className="mt-12 grid grid-cols-[minmax(0,1fr)] items-start gap-8 md:mt-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-14"
            role="region"
            aria-roledescription="carousel"
            aria-label="Our services"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(e) => !regionRef.current?.contains(e.relatedTarget as Node) && setPaused(false)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') go(1)
              if (e.key === 'ArrowLeft') go(-1)
            }}
          >
            {/* Synced text — changes with the active slide */}
            <div className="glass order-2 rounded-3xl p-6 md:order-1 md:p-10" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={cur.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.45, ease }}
                >
                  <p className="label-wide muted text-xs!">{cur.kicker}</p>
                  <h2 className="h-display mt-3 text-4xl md:text-6xl">{cur.title}</h2>
                  <p className="mt-5 text-lg leading-relaxed font-semibold md:text-xl">{cur.body}</p>
                  <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                    {cur.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-sm md:text-base">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Moving image carousel */}
            <div className="order-1 md:order-2">
              <div
                className="relative isolate aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[16/11]"
                // Keeps the rounded frame fixed and clipping on iPhone Safari while slides move inside it
                style={{ touchAction: 'pan-y', transform: 'translateZ(0)', WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}
              >
                <AnimatePresence initial={false} custom={dir}>
                  <motion.div
                    key={cur.id}
                    className="absolute inset-0 cursor-grab active:cursor-grabbing"
                    custom={dir}
                    variants={{
                      enter: (d: number) => ({ x: `${d * 100}%` }),
                      center: { x: '0%' },
                      exit: (d: number) => ({ x: `${d * -100}%` }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: reduce ? 0 : 0.8, ease }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={onDragEnd}
                    aria-roledescription="slide"
                    aria-label={`${(((index % n) + n) % n) + 1} of ${n}: ${cur.title}`}
                  >
                    <MediaView media={cur.media} pauseOffscreen />
                    <div className="scrim-card absolute inset-0 opacity-60" />
                    <span className="h-display absolute bottom-5 left-5 text-3xl text-white md:text-5xl">{cur.title}</span>
                  </motion.div>
                </AnimatePresence>
                {/* progress bar */}
                {!paused && !reduce && n > 1 && (
                  <motion.span
                    key={`p-${index}`}
                    className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white/80"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: services.slideSeconds, ease: 'linear' }}
                  />
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="grid flex-1 grid-cols-3 gap-2 md:flex md:flex-none md:flex-wrap md:gap-1" role="tablist" aria-label="Choose service">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      role="tab"
                      aria-selected={s.id === cur.id}
                      onClick={() => goTo(i)}
                      className={`pill min-h-11 px-2 text-xs md:px-4 md:text-sm ${s.id === cur.id ? 'pill-solid' : ''}`}
                    >
                      {s.title}
                    </button>
                  ))}
                </div>
                <div className="hidden gap-2 md:flex">
                  <button type="button" className="pill h-11 w-11 px-0" onClick={() => go(-1)} aria-label="Previous service">
                    <ArrowLeft />
                  </button>
                  <button type="button" className="pill h-11 w-11 px-0" onClick={() => go(1)} aria-label="Next service">
                    <Arrow />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </MediaSection>
      <CtaBand />
    </>
  )
}
