import { motion } from 'motion/react'
import type { ProcessStep } from '../../content/types'
import { ease } from '../../components/motion/ease'
import { ProcessGlyph } from '../../components/ui/Icons'

/** The five stages, one per screen; the one in the middle of the screen lights up. */
export function ProcessSteps({ steps, active, register }: { steps: ProcessStep[]; active: number; register: (i: number) => (el: HTMLElement | null) => void }) {
  return (
    <ol className="container-x relative mt-12 space-y-[18vh] pb-[20vh] md:mt-20">
      {steps.map((s, i) => (
        <li key={s.id} ref={register(i)} data-index={i} className="grid items-center gap-6 md:grid-cols-[auto_1fr] md:gap-12">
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
  )
}
