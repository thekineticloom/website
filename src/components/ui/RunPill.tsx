import type { ReactNode } from 'react'
import { SmartLink } from './SmartLink'
import { RunLine } from './RunLine'

/** Outline button with the same silver running light as the current page in the menu. `delay` starts the light at a different point. */
export function RunPill({ href, delay = 0, children }: { href: string; delay?: number; children: ReactNode }) {
  return (
    <span className="relative inline-flex" style={{ ['--run-delay' as string]: `${delay}s` }}>
      <SmartLink href={href} className="pill run-pill relative h-11">
        {children}
        <RunLine radius={22} />
      </SmartLink>
    </span>
  )
}
