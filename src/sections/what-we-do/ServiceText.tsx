import { AnimatePresence, motion } from 'motion/react'
import type { ServiceSlide } from '../../content/types'
import { ease } from '../../components/motion/ease'

/** Glass text panel that changes with the active service slide. Screen readers hear changes only when the visitor made them (`announce`). */
export function ServiceText({ cur, announce }: { cur: ServiceSlide; announce: boolean }) {
  return (
    <div className="glass order-2 rounded-3xl p-6 md:order-1 md:p-10" aria-live={announce ? 'polite' : 'off'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={cur.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.45, ease }}
        >
          <p className="label-wide muted text-base!">{cur.kicker}</p>
          <h2 className="h-display mt-3 text-[clamp(1.45rem,7.2vw,2.25rem)] break-words md:text-[clamp(1.2rem,2.75vw,2.75rem)]">{cur.title}</h2>
          <p className="mt-5 text-lg leading-relaxed font-medium md:text-xl">{cur.body}</p>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {cur.bullets.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm md:text-base">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                {b}
              </li>
            ))}
          </ul>
          {cur.note && <p className="muted mt-5 text-sm">{cur.note}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
