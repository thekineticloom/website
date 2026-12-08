import type { ReactNode } from 'react'

/** Big Audiowide display title, as in CONTACT / MOTORSPORT / FITNESS from the designs. */
export function DisplayTitle({ children, as: Tag = 'h1', className = '' }: { children: ReactNode; as?: 'h1' | 'h2' | 'h3'; className?: string }) {
  return <Tag className={`h-display text-[clamp(2.75rem,11vw,9rem)] ${className}`}>{children}</Tag>
}
