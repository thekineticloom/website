import { useEffect, useState } from 'react'

export type Theme = 'night' | 'day'
const QUERY = '(prefers-color-scheme: light)'

/** Follows the device's light/dark setting, live. Dark is used when the device gives no preference. */
export function currentTheme(): Theme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'night'
  return window.matchMedia(QUERY).matches ? 'day' : 'night'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const on = () => setTheme(mq.matches ? 'day' : 'night')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.removeItem('tkl-theme') // old manual choice from the removed toggle
    } catch {
      /* private mode */
    }
  }, [theme])
  return { theme }
}
