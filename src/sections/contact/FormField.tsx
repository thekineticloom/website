import type { ChangeEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Fields } from './contactForm'

interface Props {
  k: keyof Fields
  label: string
  value: string
  error?: string | false
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  onBlur: () => void
  type?: string
  textarea?: boolean
  auto?: string
  optional?: boolean
}

/** One underlined form field with label, "(optional)" note and an animated error line. */
export function FormField({ k, label, value, error: err, onChange, onBlur, type, textarea, auto, optional }: Props) {
  const common = {
    id: `f-${k}`,
    name: k,
    value,
    onChange,
    onBlur,
    'aria-invalid': !!err,
    'aria-describedby': err ? `e-${k}` : undefined,
    required: !optional,
    className:
      'peer mt-2 w-full border-0 border-b bg-transparent px-0 py-3 text-lg text-white outline-none placeholder:text-white/40 focus:border-white focus:ring-0 transition-colors ' +
      (err ? 'border-red-300' : 'border-white/60'),
  }
  return (
    <div className={textarea ? 'md:col-span-2' : ''}>
      <label htmlFor={`f-${k}`} className="text-base font-medium text-white">
        {label}
        {optional ? <span className="ml-2 text-sm text-white/60">(optional)</span> : '*'}
      </label>
      {textarea ? (
        <textarea {...common} rows={5} className={common.className + ' resize-y'} />
      ) : (
        <input {...common} type={type || 'text'} autoComplete={auto} inputMode={type === 'email' ? 'email' : type === 'tel' ? 'tel' : undefined} />
      )}
      <AnimatePresence>
        {err && (
          <motion.p
            id={`e-${k}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 text-sm text-red-200"
            role="alert"
          >
            {err}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
