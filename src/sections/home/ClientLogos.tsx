import { useContent } from '../../content/ContentProvider'
import { Reveal } from '../../components/motion/Reveal'
import type { ClientLogo } from '../../content/types'

/**
 * Home "Our clients": a band of client logos separated by dots that runs on a loop.
 * No borders or frames. Logos are a list in /admin (Our clients → Logos): add one and it joins the band.
 */
export function ClientLogos() {
  const { clients } = useContent()
  const logos = clients.logos.filter((l) => l?.logo?.src)
  if (!logos.length) return null
  // Repeat short lists so the band is always wider than the screen, then double it for a seamless loop
  const reps = Math.max(1, Math.ceil(8 / logos.length))
  const run: ClientLogo[] = Array.from({ length: reps }, () => logos).flat()
  const seconds = run.length * 3.2
  return (
    <section className="mt-20 md:mt-28" aria-label={clients.heading}>
      <Reveal className="container-x">
        <h2 className="label-wide text-center">{clients.heading}</h2>
      </Reveal>
      <Reveal delay={0.1} className="logo-band mt-8 md:mt-10">
        {/* Screen readers get one clean list; the moving band is decoration */}
        <ul className="sr-only">
          {logos.map((l, i) => (
            <li key={i}>{l.name}</li>
          ))}
        </ul>
        <div className="logo-track" style={{ animationDuration: `${seconds}s` }} aria-hidden="true">
          {[0, 1].map((half) => (
            <div key={half} className="logo-run">
              {run.map((l, i) => (
                <div key={i} className="flex items-center">
                  <img src={l.logo.src} alt="" loading="lazy" decoding="async" draggable={false} className="logo-img" />
                  <span className="logo-dot" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="media-shield" aria-hidden="true" />
      </Reveal>
    </section>
  )
}
