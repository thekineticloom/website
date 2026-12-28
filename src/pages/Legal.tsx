import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useContent } from '../content/ContentProvider'
import { MediaSection } from '../components/backgrounds/MediaSection'
import { DisplayTitle } from '../components/ui/DisplayTitle'
import { useSeo } from '../lib/seo'

const UPDATED = '27 December 2026'

function Shell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const { contact } = useContent()
  useSeo()
  return (
    <MediaSection media={contact.background} scrim="deep" label={title} className="min-h-screen-safe">
      <div className="container-x pt-safe-header pb-24">
        <p className="label-wide">Last updated {UPDATED}</p>
        <DisplayTitle className="mt-4">{title}</DisplayTitle>
        <div className="glass mt-10 max-w-3xl rounded-3xl p-6 md:p-10">
          <p className="text-lg font-medium md:text-xl">{intro}</p>
          <div className="legal mt-8 space-y-6 text-base leading-relaxed text-[var(--fg-muted)] md:text-lg">{children}</div>
        </div>
      </div>
    </MediaSection>
  )
}

const H = ({ children }: { children: ReactNode }) => <h2 className="pt-4 font-title text-base text-white md:text-lg">{children}</h2>
const Ul = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-2 pl-5">{children}</ul>

export function Privacy() {
  const { site } = useContent()
  const mail = (
    <a className="underline underline-offset-2" href={`mailto:${site.email}`}>
      {site.email}
    </a>
  )
  return (
    <Shell title="Privacy Policy" intro={`${site.name} collects only what you choose to send us, and uses it only to reply to you.`}>
      <H>What we collect</H>
      <p>When you fill in our contact form we receive:</p>
      <Ul>
        <li>your first name, email address and, if you add them, your last name and phone number</li>
        <li>your message</li>
        <li>the page you sent it from and the country your connection came from</li>
      </Ul>
      <p>
        We don&apos;t use advertising or tracking cookies, and we don&apos;t run analytics that follow you around the web. Cloudflare Web Analytics counts page visits and loading speed for us without cookies. To protect the form from spam,
        our server briefly keeps a scrambled (one-way coded) version of your internet address. It can&apos;t be turned back into your address and is deleted automatically after a short time.
      </p>

      <H>Why we use it</H>
      <p>
        Only to reply to your enquiry and, if we work together, to plan and deliver your project. We never sell or rent your details, and we won&apos;t add you to a
        mailing list without asking.
      </p>

      <H>Who else handles it</H>
      <Ul>
        <li>Cloudflare, which hosts this website and stores form messages for us.</li>
        <li>Web3Forms, which forwards a copy of each message to our email inbox.</li>
        <li>Google (Gmail), where we read and answer email.</li>
      </Ul>
      <p>These services may store data on servers outside India. They only process it on our behalf.</p>

      <H>How long we keep it</H>
      <p>Form messages are deleted automatically after 12 months, sooner if you ask. Emails about a project we work on together are kept as long as needed for that work and our records.</p>

      <H>Your rights</H>
      <p>
        You can ask us to show, correct or delete the details we hold about you, or withdraw your consent, at any time. Email {mail} and we&apos;ll respond
        within 30 days at the latest. If you&apos;re not satisfied, you can also complain to the Data Protection Board of India.
      </p>

      <H>Keeping it safe</H>
      <p>
        The site uses encrypted connections (https). Messages are kept in storage only we can sign in to, and that sign-in is protected against password guessing.
        If your details were ever exposed, we would tell you promptly.
      </p>

      <H>Contact</H>
      <p>Questions about your data go to {mail}.</p>
      <p>
        We may update this policy. The date at the top shows the latest version. See also our{' '}
        <Link to="/terms" className="underline underline-offset-2">
          Terms of Use
        </Link>
        .
      </p>
    </Shell>
  )
}

export function Terms() {
  const { site } = useContent()
  return (
    <Shell title="Terms of Use" intro={`By using this website you agree to these terms. They are kept short on purpose.`}>
      <H>Our work belongs to us and our clients</H>
      <p>
        All videos, photos, designs, text and the {site.name} name and logo on this site belong to {site.name} or to the clients we made them for. You may
        view and share links to our pages, but you may not download, copy, re-upload or reuse any of it without our written permission.
      </p>

      <H>Information, not an offer</H>
      <p>
        This website describes what we do in general terms. Nothing on it is a binding offer, quote or guarantee of results. A project, its price and what we
        deliver are fixed only in a written agreement signed by both sides.
      </p>

      <H>Links to other sites</H>
      <p>We link to services such as Instagram. We aren&apos;t responsible for their content or how they treat your data.</p>

      <H>Using the site fairly</H>
      <p>Please don&apos;t try to break, overload or get into parts of the site that aren&apos;t meant for the public, or use the contact form to send spam.</p>

      <H>Liability</H>
      <p>
        We take care to keep the site accurate and available, but it is provided &ldquo;as is&rdquo;. As far as the law allows, we aren&apos;t liable for losses
        that come from using it.
      </p>

      <H>Law</H>
      <p>These terms are governed by the laws of India.</p>

      <H>Contact</H>
      <p>
        Questions:{' '}
        <a className="underline underline-offset-2" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        . How we handle your details is explained in our{' '}
        <Link to="/privacy" className="underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </Shell>
  )
}
