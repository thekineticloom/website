import { Logo } from './Logo'

/**
 * The original logo on its Cold white ground, as the brand kit asks: never straight on a dark colour,
 * 120 px wide at least, with a tenth of its width kept empty on every side.
 */
export function LogoPlate({ animate = false, className = 'p-3', size = 'w-30' }: { animate?: boolean; className?: string; size?: string }) {
  return (
    <span className={`block bg-white text-black [--logo-accent:#001c55] ${className}`}>
      <Logo animate={animate} className={`block h-auto ${size}`} />
    </span>
  )
}
