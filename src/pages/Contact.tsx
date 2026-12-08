import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useContent } from '../content/ContentProvider'
import { safeHref } from '../components/Blocks'
import { DisplayTitle, MediaSection, Reveal } from '../components/Section'
import { Instagram, Mail } from '../components/Icons'
import { useSeo } from '../lib/seo'

type Fields = { firstName: string; lastName: string; email: string; phone: string; message: string }
type Errors = Partial<Record<keyof Fields, string>>
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(f: Fields): Errors {
  const e: Errors = {}
  if (!f.firstName.trim()) e.firstName = 'Please enter your first name'
  if (!f.lastName.trim()) e.lastName = 'Please enter your last name'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please enter a valid email address'
  if (f.message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters)'
  return e
}

export default function Contact() {
  const { contact, site } = useContent()
  useSeo(contact.title, contact.body)
  // "Fill our form" buttons link to /contact#form: jump straight to the form
  const { hash } = useLocation()
  useEffect(() => {
    if (hash !== '#form') return
    const t = window.setTimeout(() => document.getElementById('form')?.scrollIntoView({ behavior: 'smooth' }), 450)
    return () => window.clearTimeout(t)
  }, [hash])
  const [fields, setFields] = useState<Fields>({ firstName: '', lastName: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [honey, setHoney] = useState('') // spam trap
  const [limitMsg, setLimitMsg] = useState('')
  const openedAt = useRef(Date.now()) // bots submit instantly; people take a few seconds

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
    setTouched({ firstName: true, lastName: true, email: true, message: true })
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    if (honey) return setStatus('sent')
    setStatus('sending')

    const payload = { ...fields, page: window.location.href, website: honey, elapsed: Date.now() - openedAt.current }
    // 1) Save to your own inbox (Cloudflare R2, visible in /admin → Inbox)
    let saved = false
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (r.status === 429) {
        // Too many messages from this visitor: show the server's message and don't email either
        const data = (await r.json().catch(() => null)) as { error?: string } | null
        setLimitMsg(data?.error || 'Please try again later.')
        setStatus('error')
        return
      }
      saved = r.ok
    } catch {
      saved = false
    }
    // 2) Optionally email it to you through Web3Forms (free) if a key is set in /admin
    let emailed = false
    if (site.web3formsKey) {
      try {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: site.web3formsKey,
            subject: `New enquiry from ${fields.firstName} ${fields.lastName}`,
            from_name: site.name,
            name: `${fields.firstName} ${fields.lastName}`,
            email: fields.email,
            replyto: fields.email,
            phone: fields.phone || '—',
            message: fields.message,
          }),
        })
        emailed = r.ok
      } catch {
        emailed = false
      }
    }

    const ok = saved || emailed
    setLimitMsg('')
    setStatus(ok ? 'sent' : 'error')
    if (ok) setFields({ firstName: '', lastName: '', email: '', phone: '', message: '' })
  }

  const field = (k: keyof Fields, label: string, opts: { type?: string; textarea?: boolean; auto?: string; optional?: boolean } = {}) => {
    const err = touched[k] && errors[k]
    const common = {
      id: `f-${k}`,
      name: k,
      value: fields[k],
      onChange: set(k),
      onBlur: blur(k),
      'aria-invalid': !!err,
      'aria-describedby': err ? `e-${k}` : undefined,
      required: !opts.optional,
      className:
        'peer mt-2 w-full border-0 border-b bg-transparent px-0 py-3 text-lg text-white outline-none placeholder:text-white/40 focus:border-white focus:ring-0 transition-colors ' +
        (err ? 'border-red-300' : 'border-white/60'),
    }
    return (
      <div className={opts.textarea ? 'md:col-span-2' : ''}>
        <label htmlFor={`f-${k}`} className="text-base font-medium text-white">
          {label}
          {opts.optional ? <span className="ml-2 text-sm text-white/60">(optional)</span> : '*'}
        </label>
        {opts.textarea ? (
          <textarea {...common} rows={5} className={common.className + ' resize-y'} />
        ) : (
          <input {...common} type={opts.type || 'text'} autoComplete={opts.auto} inputMode={opts.type === 'email' ? 'email' : opts.type === 'tel' ? 'tel' : undefined} />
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

  return (
    <>
      <MediaSection media={contact.background} scrim="hero" priority label="Contact" className="flex min-h-[62dvh] items-center justify-center">
        <div className="container-x pt-safe-header pb-16 text-center">
          <Reveal>
            <DisplayTitle className="text-[clamp(3.25rem,15vw,11rem)]!">{contact.title}</DisplayTitle>
          </Reveal>
        </div>
      </MediaSection>

      {/* Navy block from the design — rendered as a navy-tinted scrim over the media, not a flat colour */}
      <MediaSection id="form" media={contact.background} scrim="navy" className="scroll-mt-4 py-20 text-white md:py-28" label="Get in touch">
        <div className="container-x max-w-4xl">
          <Reveal>
            <h2 className="font-wide text-3xl md:text-5xl">{contact.heading}</h2>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="mt-6 max-w-xl text-lg text-white/85">{contact.body}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-12 block">
            <AnimatePresence mode="wait">
              {status === 'sent' ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass flex min-h-80 flex-col items-start justify-center rounded-3xl p-8"
                  role="status"
                >
                  <p className="font-wide text-2xl">Message sent</p>
                  <p className="mt-4 text-lg text-white/85">{contact.successMessage}</p>
                  <button type="button" className="pill mt-8 border-white/90 text-white hover:bg-white hover:text-navy" onClick={() => setStatus('idle')}>
                    Send another
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" noValidate onSubmit={onSubmit} className="grid gap-8 md:grid-cols-2" aria-label="Contact form">
                  {field('firstName', 'First Name', { auto: 'given-name' })}
                  {field('lastName', 'Last Name', { auto: 'family-name' })}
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
                      className="pill border-white/90 px-8 text-base font-semibold text-white hover:bg-white hover:text-navy disabled:cursor-wait disabled:opacity-60"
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
          </Reveal>

          {/* Other ways to reach us, after the form */}
          <Reveal delay={0.05} className="mt-16 block">
            <p className="max-w-xl text-lg text-white/85">{contact.afterForm}</p>
            <div className="mt-6 flex gap-3">
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent('Project enquiry')}`}
                className="inline-flex size-14 items-center justify-center rounded-full border border-white/70 transition-colors hover:bg-white hover:text-navy"
                aria-label={`Email us at ${site.email}`}
                title={site.email}
              >
                <Mail className="h-6 w-6" />
              </a>
              <a
                href={safeHref(site.instagramUrl)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex size-14 items-center justify-center rounded-full border border-white/70 transition-colors hover:bg-white hover:text-navy"
                aria-label={`Instagram ${site.instagramHandle}`}
                title={site.instagramHandle}
              >
                <Instagram className="h-6 w-6" />
              </a>
            </div>
          </Reveal>
        </div>
      </MediaSection>
    </>
  )
}
