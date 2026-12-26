import { useCallback, useEffect, useState } from 'react'
import { useReducedMotion, type PanInfo } from 'motion/react'
import type { ServicesContent } from '../../content/types'
import { useDocumentVisible } from '../../lib/hooks'

/**
 * State for the What we do carousel: current slide, direction, pause, auto-advance and swipe.
 * Auto-advance pauses on hover/focus, when the tab is hidden, and for reduced-motion users.
 * It stops for good once the visitor picks a service, swipes or touches the block: from then on they are reading.
 */
export function useServiceCarousel(services: ServicesContent) {
  const slides = services.slides
  const n = slides.length
  const [[index, dir], setIndex] = useState<[number, number]>([0, 1])
  const [hovering, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const paused = hovering || held
  const reduce = useReducedMotion()
  const visible = useDocumentVisible()
  const pos = ((index % n) + n) % n
  const cur = slides[pos]

  const advance = useCallback((d: number) => setIndex(([i]) => [(i + d + n) % n, d]), [n])
  const hold = () => setHeld(true)
  const go = (d: number) => {
    hold()
    advance(d)
  }
  const goTo = (i: number) => {
    hold()
    setIndex(([c]) => [i, i > c ? 1 : -1])
  }

  useEffect(() => {
    if (paused || reduce || !visible || n < 2) return
    const t = window.setTimeout(() => advance(1), Math.max(2, services.slideSeconds) * 1000)
    return () => window.clearTimeout(t)
  }, [index, paused, reduce, visible, n, advance, services.slideSeconds])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2
    if (swipe < -60) go(1)
    else if (swipe > 60) go(-1)
  }

  return { slides, n, index, pos, dir, cur, paused, setPaused, hold, reduce, go, goTo, onDragEnd, slideSeconds: services.slideSeconds }
}

export type ServiceCarousel = ReturnType<typeof useServiceCarousel>
