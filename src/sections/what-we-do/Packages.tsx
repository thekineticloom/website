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
          {packages.intro && <p className="mt-5 max-w-2xl text-lg font-semibold md:text-2xl">{packages.intro}</p>}
        </Reveal>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => {
            const button = p.button?.label?.trim() ? resolveLink(p.button, site) : null
            return (
              <li key={i}>
                <Reveal className="glass flex h-full flex-col rounded-3xl p-6 md:p-8">
                  <h3 className="text-2xl font-semibold">{p.name}</h3>
                  <p className="muted mt-2">{p.suits}</p>
                  <ul className="mt-6 mb-8 grid gap-2">
                    {p.includes
                      .filter((x) => x.trim())
                      .map((x) => (
                        <li key={x} className="flex items-baseline gap-3">
                          <span className="h-1.5 w-1.5 shrink-0 -translate-y-0.5 rounded-full bg-current" />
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
      </div>
    </MediaSection>
  )
}
