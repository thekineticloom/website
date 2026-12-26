import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { Arrow } from '../../components/ui/Icons'

/** Client reviews, rotating every 7 s. Hidden until a real review is added in /admin. */
export function Testimonials() {
  const { testimonials } = useContent()
  // Signed with a role only ("Gym owner, Bengaluru"): client names are never shown.
  const items = testimonials.items.filter((t) => t.quote?.trim() && t.role?.trim())
  const [i, setI] = useState(0)
  useEffect(() => {
    if (items.length < 2) return
    const t = window.setInterval(() => setI((n) => (n + 1) % items.length), 7000)
    return () => window.clearInterval(t)
  }, [items.length])
  if (!items.length) return null
  const cur = items[i % items.length]

  return (
    <MediaSection media={testimonials.background} scrim="page" className="py-24 md:py-32" label="Client reviews">
      <div className="container-x">
        <Reveal>
          <h2 className="label-wide">{testimonials.heading}</h2>
        </Reveal>
        <div className="relative mt-10 md:mt-14">
          {/* stacked-card look from the reference */}
          <div className="glass absolute inset-x-3 -bottom-4 h-full rounded-3xl opacity-60" aria-hidden="true" />
          <div className="glass absolute inset-x-6 -bottom-8 h-full rounded-3xl opacity-30" aria-hidden="true" />
          <div className="glass-strong relative min-h-64 overflow-hidden rounded-3xl p-5 md:p-8">
            <AnimatePresence mode="wait">
              <motion.figure
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.5 }}
                className={`grid items-center gap-6 md:gap-10 ${cur.photo?.src ? 'md:grid-cols-[14rem_1fr]' : ''}`}
              >
                {cur.photo?.src && (
                  <div className="relative aspect-[4/3] w-40 overflow-hidden rounded-xl md:w-56">
                    <MediaView media={cur.photo} />
                  </div>
                )}
                <div>
                  <blockquote className="text-xl leading-snug font-semibold md:text-2xl">“{cur.quote}”</blockquote>
                  <figcaption className="muted mt-4 text-sm">
                    <span className="font-semibold">{cur.role}</span>
                  </figcaption>
                  <Link to="/gallery" className="mt-5 inline-flex min-h-11 items-center gap-2 text-lg font-semibold">
                    View Our Work <Arrow />
                  </Link>
                </div>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
        {items.length > 1 && (
          <div className="mt-14 flex gap-2" role="tablist" aria-label="Choose review">
            {items.map((_, n) => (
              <button
                key={n}
                role="tab"
                aria-selected={n === i}
                aria-label={`Review ${n + 1}`}
                onClick={() => setI(n)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span className={`block h-1.5 rounded-full bg-current transition-all ${n === i ? 'w-8' : 'w-3 opacity-40'}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </MediaSection>
  )
}
