import { AnimatePresence, motion } from 'motion/react'
import { MediaView } from '../../components/backgrounds/MediaView'
import { ease } from '../../components/motion/ease'
import { Arrow, ArrowLeft } from '../../components/ui/Icons'
import type { ServiceCarousel } from './useServiceCarousel'

/** Moving image carousel (swipe/drag), progress bar, service tabs and prev/next arrows. */
export function ServiceSlides({ c }: { c: ServiceCarousel }) {
  const { slides, n, index, pos, dir, cur, paused, reduce, go, goTo, onDragEnd, slideSeconds } = c
  if (!cur) return null
  return (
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
            aria-label={`${pos + 1} of ${n}: ${cur.title}`}
          >
            <MediaView media={cur.media} pauseOffscreen />
            <div className="scrim-card absolute inset-0 opacity-60" />
            <span className="h-display absolute right-5 bottom-5 left-5 text-[clamp(1.5rem,7.5vw,1.875rem)] text-white md:text-[clamp(1.75rem,3.4vw,3rem)]">{cur.title}</span>
          </motion.div>
        </AnimatePresence>
        {/* progress bar */}
        {!paused && !reduce && n > 1 && (
          <motion.span
            key={`p-${index}`}
            className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white/80"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: slideSeconds, ease: 'linear' }}
          />
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap gap-2 md:gap-1.5" role="tablist" aria-label="Choose service">
          {slides.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={s.id === cur.id}
              onClick={() => goTo(i)}
              className={`pill min-h-11 px-3.5 text-xs md:px-4 md:text-sm ${s.id === cur.id ? 'pill-solid' : ''}`}
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 gap-2 self-start md:flex">
          <button type="button" className="pill h-11 w-11 px-0" onClick={() => go(-1)} aria-label="Previous service">
            <ArrowLeft />
          </button>
          <button type="button" className="pill h-11 w-11 px-0" onClick={() => go(1)} aria-label="Next service">
            <Arrow />
          </button>
        </div>
      </div>
    </div>
  )
}
