import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../../content/ContentProvider'
import { FormField } from './FormField'
import { EMPTY, sendEnquiry, validate, type Errors, type Fields } from './contactForm'

/** The enquiry form (validation, spam trap, sending state) and the "Message sent" card that replaces it. */
export function ContactForm() {
  const { contact, packages, site } = useContent()
  // "Ask about Starter" on a plan opens the form with that plan already written in the message
  const [params] = useSearchParams()
  const plan = [...packages.items, packages.reelsOnly].find((p) => p.name === params.get('plan'))?.name
  const [fields, setFields] = useState<Fields>({ ...EMPTY, message: plan ? `I’d like to know more about the ${plan} plan. We sell ` : '' })
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [honey, setHoney] = useState('') // spam trap
  const [limitMsg, setLimitMsg] = useState('')
  const openedAt = useRef(Date.now()) // bots submit instantly; people take a few seconds

  const set = (k: keyof Fields) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...fields, [k]: e.target.value }
    setFields(next)
    if (touched[k]) setErrors(validate(next))
  }
  const blur = (k: keyof Fields) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors(validate(fields))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = validate(fields)
    setErrors(errs)
    setTouched({ firstName: true, email: true, message: true })
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    if (honey) return setStatus('sent')
    setStatus('sending')
    const res = await sendEnquiry(fields, site, { website: honey, elapsed: Date.now() - openedAt.current })
    setLimitMsg(res.ok ? '' : res.limitMsg)
    setStatus(res.ok ? 'sent' : 'error')
    if (res.ok) setFields(EMPTY)
  }

  const field = (k: keyof Fields, label: string, opts: { type?: string; textarea?: boolean; auto?: string; optional?: boolean } = {}) => (
    <FormField k={k} label={label} value={fields[k]} error={touched[k] && errors[k]} onChange={set(k)} onBlur={blur(k)} {...opts} />
  )

  return (
    <AnimatePresence mode="wait">
      {status === 'sent' ? (
        <motion.div
          key="ok"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass flex min-h-80 flex-col items-start justify-center rounded-3xl p-8"
          role="status"
        >
          <p className="font-title text-2xl">Message sent</p>
          <p className="mt-4 text-lg text-white/85">{contact.successMessage}</p>
          <button type="button" className="pill mt-8" onClick={() => setStatus('idle')}>
            Send another
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" noValidate onSubmit={onSubmit} className="grid gap-8 md:grid-cols-2" aria-label="Contact form">
          {field('firstName', 'First Name', { auto: 'given-name' })}
          {field('lastName', 'Last Name', { auto: 'family-name', optional: true })}
          {field('email', 'Email', { type: 'email', auto: 'email' })}
          {field('phone', 'Phone number', { type: 'tel', auto: 'tel', optional: true })}
          {field('message', 'Message', { textarea: true })}
          <input
            type="text"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
            value={honey}
            onChange={(e) => setHoney(e.target.value)}
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
            aria-hidden="true"
          />
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={status === 'sending'}
              className="pill pill-solid px-8 disabled:cursor-wait disabled:opacity-60"
            >
              {status === 'sending' ? 'Sending…' : contact.submitLabel}
            </button>
            <p className="mt-4 max-w-xl text-sm text-white/70">
              We use your details only to reply to your enquiry. See our{' '}
              <Link to="/privacy" className="underline underline-offset-2 hover:text-white">
                Privacy Policy
              </Link>
              .
            </p>
            {status === 'error' && (
              <p className="mt-4 text-sm text-red-200" role="alert">
                {limitMsg ? `${limitMsg} ` : <>Sorry, that didn&apos;t go through. </>}
                Please email us directly at{' '}
                <a className="underline" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
                .
              </p>
            )}
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
