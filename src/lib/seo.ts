import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useContent } from '../content/ContentProvider'
import { pageMeta } from './pageMeta'

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

/**
 * Updates <title>, description, canonical and OpenGraph/Twitter tags for the current page.
 * The wording comes from pageMeta(), the same rules Cloudflare uses before the page is sent.
 */
export function useSeo() {
  const content = useContent()
  const { pathname } = useLocation()
  useEffect(() => {
    const { site } = content
    const meta = pageMeta(pathname, content)
    const base = site.url.replace(/\/$/, '')
    const url = base + (meta.path === '/' ? '/' : meta.path)
    const img = meta.image || site.ogImage
    const absImg = img.startsWith('http') ? img : base + img
    document.title = meta.title
    setMeta('name', 'description', meta.description)
    setMeta('name', 'robots', meta.index ? 'index, follow, max-image-preview:large' : 'noindex')
    setMeta('property', 'og:title', meta.title)
    setMeta('property', 'og:description', meta.description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', absImg)
    setMeta('name', 'twitter:title', meta.title)
    setMeta('name', 'twitter:description', meta.description)
    setMeta('name', 'twitter:image', absImg)
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = url
  }, [pathname, content])
}
