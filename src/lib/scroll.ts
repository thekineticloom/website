import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

/**
 * After the page shows, smoothly scroll to the element named in the URL hash (#id).
 * `only` limits it to one hash (e.g. '#form'). `delay` lets the page fade in first.
 */
export function useHashScroll(delay: number, dep?: unknown, only?: string) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash || (only && hash !== only)) return
    const t = window.setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' }), delay)
    return () => window.clearTimeout(t)
  }, [hash, dep, delay, only])
}

/** Top bar: slides away while scrolling down, returns when scrolling up (always shown near the top). */
export function useHideOnScroll() {
  const [tucked, setTucked] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 80) setTucked(false)
      else if (y > last + 4) setTucked(true)
      else if (y < last - 4) setTucked(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return tucked
}

/** Scroll spy: the item nearest the middle of the screen is active. Attach `register(i)` as each item's ref, with data-index. */
export function useScrollSpy(count: number) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [count])
  const register = (i: number) => (el: HTMLElement | null) => {
    refs.current[i] = el
  }
  const jump = (i: number) => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  return { active, register, jump }
}
