import { motion } from 'motion/react'
import type { ProcessStep } from '../../content/types'
import { ease } from '../../components/motion/ease'
import { ProcessGlyph } from '../../components/ui/Icons'

/** Sticky row of circular stage icons with an animated progress line; tap an icon to jump to that stage. */
export function ProcessStageBar({ steps, active, onJump }: { steps: ProcessStep[]; active: number; onJump: (i: number) => void }) {
  const progress = steps.length > 1 ? active / (steps.length - 1) : 1
  return (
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
                onClick={() => onJump(i)}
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
  )
}
