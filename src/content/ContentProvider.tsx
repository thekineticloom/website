import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { siteConfig } from '../config/site.config'
import type { SiteContent } from './types'
import { mergeContent, upgradeContent } from './merge'

interface ContentState {
  content: SiteContent
  /** true once the live content has been fetched (or failed and fallen back to defaults). */
  ready: boolean
  /** true when rendered inside the /admin live preview. */
  preview: boolean
}

const Ctx = createContext<ContentState>({ content: siteConfig, ready: false, preview: false })

export const PREVIEW_MESSAGE = 'tkl:preview-content'
const isPreview = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('preview') && window.parent !== window

export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ContentState>({ content: siteConfig, ready: false, preview: isPreview() })

  useEffect(() => {
    let cancelled = false
    let gotPreview = false
    const ctrl = new AbortController()
    // Never block the page for long: fall back to defaults after 2.5s.
    const timer = window.setTimeout(() => ctrl.abort(), 2500)

    fetch('/api/content', { signal: ctrl.signal, cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((data) => {
        if (cancelled || gotPreview) return
        setState((s) => ({ ...s, ready: true, content: data && typeof data === 'object' ? upgradeContent(mergeContent(siteConfig, data), siteConfig) : s.content }))
      })
      .finally(() => window.clearTimeout(timer))

    // Live preview from the admin editor: it posts the unsaved draft into this iframe.
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== PREVIEW_MESSAGE) return
      gotPreview = true
      setState({ content: upgradeContent(mergeContent(siteConfig, e.data.content), siteConfig), ready: true, preview: true })
    }
    if (isPreview()) {
      window.addEventListener('message', onMessage)
      window.parent.postMessage({ type: 'tkl:preview-ready' }, window.location.origin)
    }
    return () => {
      cancelled = true
      ctrl.abort()
      window.removeEventListener('message', onMessage)
    }
  }, [])

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

export const useContent = () => useContext(Ctx).content
export const useContentState = () => useContext(Ctx)
