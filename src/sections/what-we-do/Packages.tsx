import { useContent } from '../../content/ContentProvider'
import { MediaSection } from '../../components/backgrounds/MediaSection'
import { Reveal } from '../../components/motion/Reveal'
import { SmartLink } from '../../components/ui/SmartLink'
import { completePackages } from '../../lib/complete'
import { resolveLink } from '../../lib/links'

/** What We Do "Packages": name, who it suits, what is included. Never a price. Hidden until one is filled in in /admin. */
export function Packages() {
  const content = useContent()
  const { packages, site, contact } = content
  const items = completePackages(content)
  if (!items.length) return null
  return (
    <MediaSection id="packages" media={contact.background} scrim="deep" label={packages.heading} className="scroll-mt-4 py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <h2 className="label-wide">{packages.heading}</h2>
          {packages.intro && <p className="statement mt-5 max-w-3xl">{packages.intro}</p>}
        </Reveal>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => {
            const button = p.button?.label?.trim() ? resolveLink(p.button, site) : null
            return (
              <li key={i}>
                <Reveal className="glass flex h-full flex-col rounded-3xl p-6 md:p-8">
                  <h3 className="font-title text-3xl">{p.name}</h3>
                  <p className="muted mt-2">{p.suits}</p>
                  <ul className="mt-6 mb-8 grid gap-2">
                    {p.includes
                      .filter((x) => x.trim())
                      .map((x) => (
                        <li key={x} className="flex items-baseline gap-3">
                          <span className="h-1.5 w-1.5 shrink-0 -translate-y-0.5 bg-current" />
                          {x}
                        </li>
                      ))}
                  </ul>
                  {button && (
                    <SmartLink href={button.href} className="pill mt-auto self-start">
                      {button.label}
                    </SmartLink>
                  )}
                </Reveal>
              </li>
            )
          })}
        </ul>
        <ReelsOnly />
      </div>
    </MediaSection>
  )
}

/** Wide panel under the plans: one service, four monthly amounts, one button. */
function ReelsOnly() {
  const { packages, site } = useContent()
  const { name, body, options, button: raw } = packages.reelsOnly
  const shown = options.filter((o) => o.amount.trim())
  if (!shown.length) return null
  const button = raw.label.trim() ? resolveLink(raw, site) : null
  return (
    <Reveal className="glass mt-5 grid gap-8 rounded-3xl p-6 md:p-8 lg:grid-cols-[1fr_2fr] lg:gap-12">
      <div className="flex flex-col">
        <h3 className="font-title text-3xl">{name}</h3>
        <p className="muted mt-2 mb-6">{body}</p>
        {button && (
          <SmartLink href={button.href} className="pill mt-auto self-start max-lg:hidden">
            {button.label}
          </SmartLink>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 lg:content-center">
        {shown.map((o) => (
          <li key={o.amount} className="border-t border-[var(--line)] pt-4">
            <p className="font-title text-2xl font-semibold md:text-3xl">{o.amount}</p>
            <p className="muted mt-1">a month</p>
            <p className="mt-3">{o.detail}</p>
            {o.reviews?.trim() && <p className="mt-1">{o.reviews}</p>}
          </li>
        ))}
      </ul>
      {button && (
        <SmartLink href={button.href} className="pill self-start justify-self-start lg:hidden">
          {button.label}
        </SmartLink>
      )}
    </Reveal>
  )
}
