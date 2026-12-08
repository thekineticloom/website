import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { safeHref } from '../../lib/links'

/** Internal paths use the client-side router; anything else is a normal link. */
export function SmartLink({ href: rawHref, className, children }: { href: string; className?: string; children: ReactNode }) {
  const href = safeHref(rawHref)
  if (href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    )
  }
  const external = /^https?:/.test(href)
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
    </a>
  )
}
