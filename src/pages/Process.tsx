import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { DisplayTitle, PageBackdrop, Reveal } from '../components/Section'
import { ProcessGlyph } from '../components/Icons'
import { CtaBand } from '../components/Blocks'
import { useSeo } from '../lib/seo'

const ease = [0.22, 1, 0.36, 1] as const

export default function Process() {
  const { process } = useContent()
  useSeo(process.kicker, process.intro)
  const steps = process.steps
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])

  // Scroll state: the step nearest the middle of the screen becomes active
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [steps.length])

  const jump = (i: number) => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const progress = steps.length > 1 ? active / (steps.length - 1) : 1

  return (
    <>
      <PageBackdrop media={process.background} />
      <div className="container-x pt-safe-header pb-10">
        <Reveal>
          <p className="label-wide">{process.kicker}</p>
        </Reveal>
        <Reveal delay={0.05}>
          <DisplayTitle className="mt-4 max-w-5xl text-[clamp(2.5rem,8vw,7rem)]!">{process.heading}</DisplayTitle>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="muted mt-6 max-w-2xl text-lg md:text-xl">{process.intro}</p>
        </Reveal>
      </div>

      {/* Sticky row of circular stage icons with an animated progress line */}
      <div className="sticky top-[calc(env(safe-area-inset-top)+4.5rem)] z-20 md:top-[calc(env(safe-area-inset-top)+5rem)]">
        <div className="container-x">
          <div className="glass-strong relative rounded-full px-3 py-2 md:px-6 md:py-3">
            <div className="relative flex items-center justify-between">
              <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-current opacity-25" aria-hidden="true" />
              <motion.div
                className="absolute top-1/2 left-6 h-0.5 origin-left -translate-y-1/2 bg-current"
                style={{ width: 'calc(100% - 3rem)' }}
                animate={{ scaleX: progress }}
                transition={{ duration: 0.6, ease }}
                aria-hidden="true"
              />
              {steps.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Stage ${i + 1}: ${s.title}`}
                  aria-current={i === active ? 'step' : undefined}
                  className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-500 md:h-14 md:w-14 ${
                    i <= active ? 'border-transparent bg-[var(--fg)] text-[rgb(var(--scrim-rgb))]' : 'glass border-[var(--line)]'
                  } ${i === active ? 'scale-110' : ''}`}
                >
                  <ProcessGlyph icon={s.icon} className="h-5 w-5 md:h-6 md:w-6" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ol className="container-x relative mt-12 space-y-[18vh] pb-[20vh] md:mt-20">
        {steps.map((s, i) => (
          <li
            key={s.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            data-index={i}
            className="grid items-center gap-6 md:grid-cols-[auto_1fr] md:gap-12"
          >
            <motion.div
              className="flex h-28 w-28 items-center justify-center rounded-full border md:h-44 md:w-44"
              animate={{
                scale: i === active ? 1 : 0.86,
                opacity: i === active ? 1 : 0.55,
              }}
              transition={{ duration: 0.6, ease }}
              style={{ borderColor: 'var(--line)', background: 'var(--glass)', backdropFilter: 'blur(14px)' }}
            >
              <ProcessGlyph icon={s.icon} className="h-12 w-12 md:h-16 md:w-16" />
            </motion.div>
            <motion.div
              className="glass max-w-2xl rounded-3xl p-6 md:p-10"
              animate={{ opacity: i === active ? 1 : 0.6, x: i === active ? 0 : 8 }}
              transition={{ duration: 0.6, ease }}
            >
              <p className="label-wide muted text-xs!">Stage {String(i + 1).padStart(2, '0')}</p>
              <h2 className="h-display mt-3 text-3xl md:text-5xl">{s.title}</h2>
              <p className="mt-4 text-lg leading-relaxed font-semibold md:text-xl">{s.summary}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {s.details.map((d) => (
                  <li key={d} className="pill pointer-events-none text-xs">
                    {d}
                  </li>
                ))}
              </ul>
            </motion.div>
          </li>
        ))}
      </ol>
      <CtaBand />
    </>
  )
}
