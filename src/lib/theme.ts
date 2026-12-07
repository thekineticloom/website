import { useCallback, useEffect, useState } from 'react'

export type Theme = 'night' | 'day'
const KEY = 'tkl-theme'

export function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'day' || saved === 'night') return saved
  } catch {
    /* private mode */
  }
  return 'night' // dark editorial look is the signature default
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])
  const toggle = useCallback(() => setTheme((t) => (t === 'night' ? 'day' : 'night')), [])
  return { theme, toggle }
}
