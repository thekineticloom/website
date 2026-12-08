import type { Ref } from 'react'
import { motion } from 'motion/react'
import { ease } from '../motion/ease'

interface Props {
  ref: Ref<HTMLButtonElement>
  open: boolean
  menuId: string
  onToggle: () => void
  /** Tells the menu whether it was opened by keyboard (then the first link gets focus). */
  onKeyboardOpen: (byKeyboard: boolean) => void
}

/** Hamburger that morphs into an X. Phone: plain icon on the right. Desktop: circled, on the left. */
export function MenuButton({ ref, open, menuId, onToggle, onKeyboardOpen }: Props) {
  return (
    <button
      ref={ref}
      type="button"
      className="-mr-3 drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)] inline-flex size-12 items-center justify-center rounded-full text-[var(--fg)] md:mr-0 md:border md:border-[var(--line)] md:transition-colors md:duration-300 md:hover:bg-[var(--fg)] md:hover:text-[rgb(var(--scrim-rgb))]"
      aria-expanded={open}
      aria-controls={menuId}
      aria-haspopup="true"
      aria-label={open ? 'Close menu' : 'Open menu'}
      onPointerDown={() => onKeyboardOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onKeyboardOpen(true)
      }}
      onClick={onToggle}
    >
      <span className="relative block h-3.5 w-5" aria-hidden="true">
        <motion.span
          className="absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current"
          animate={open ? { y: 6, rotate: 45 } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.35, ease }}
        />
        <motion.span
          className="absolute left-0 top-1.5 h-0.5 w-5 rounded-full bg-current"
          animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.4 : 1 }}
          transition={{ duration: 0.25, ease }}
        />
        <motion.span
          className="absolute left-0 top-3 h-0.5 w-5 rounded-full bg-current"
          animate={open ? { y: -6, rotate: -45 } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.35, ease }}
        />
      </span>
    </button>
  )
}
