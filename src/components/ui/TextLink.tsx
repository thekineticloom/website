import type { ReactNode } from 'react'
import { SmartLink } from './SmartLink'

/** Plain underlined link used over films instead of a boxed button. `main` marks the most important one in a group. */
export function TextLink({ href, main = false, children }: { href: string; main?: boolean; children: ReactNode }) {
  return (
    <SmartLink href={href} className={`text-link ${main ? 'text-link-main' : ''}`}>
      {children}
    </SmartLink>
  )
}
