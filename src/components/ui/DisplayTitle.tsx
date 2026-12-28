import type { ReactNode } from 'react'

/** Big wide display title, as in CONTACT / MOTORSPORT / FITNESS from the designs. */
export function DisplayTitle({ children, as: Tag = 'h1', className = '' }: { children: ReactNode; as?: 'h1' | 'h2' | 'h3'; className?: string }) {
  return <Tag className={`h-display text-[clamp(3rem,12vw,9.5rem)] ${className}`}>{children}</Tag>
}
