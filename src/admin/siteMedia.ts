import { createContext, useContext } from 'react'
import type { Media, SiteContent } from '../content/types'
import { labelFor } from './labels'
import type { Path } from './path'

export interface SiteMediaEntry {
  path: Path
  media: Media
  /** Where it shows on the site, e.g. "Our Process page › Background". */
  where: string
}

export const isMediaValue = (v: unknown): v is Media =>
  !!v && typeof v === 'object' && !Array.isArray(v) && ((v as Media).type === 'image' || (v as Media).type === 'video') && typeof (v as Media).src === 'string'

/** A friendly name for one step of a path: a card's title or name beats "#3". */
function stepName(parent: unknown, key: string | number): string {
  if (typeof key === 'number') {
    const item = (parent as unknown[])[key] as Record<string, unknown> | undefined
    const name = item && (item.title || item.name || item.label)
    return typeof name === 'string' && name.trim() ? name.trim() : `#${key + 1}`
  }
  return labelFor(key)
}

/** Every photo and video the content uses, in editor order, with where it shows. */
export function collectSiteMedia(content: SiteContent): SiteMediaEntry[] {
  const out: SiteMediaEntry[] = []
  const walk = (node: unknown, path: Path, names: string[]) => {
    if (isMediaValue(node)) {
      if (node.src) out.push({ path, media: node, where: names.join(' › ') })
      return
    }
    if (Array.isArray(node)) node.forEach((v, i) => walk(v, [...path, i], [...names, stepName(node, i)]))
    else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) walk(v, [...path, k], [...names, stepName(node, k)])
  }
  walk(content, [], [])
  return out
}

/** One entry per distinct file (the same hero video can sit in two sections). */
export function uniqueBySrc(entries: SiteMediaEntry[]): Array<SiteMediaEntry & { usedIn: string[] }> {
  const map = new Map<string, SiteMediaEntry & { usedIn: string[] }>()
  for (const e of entries) {
    const hit = map.get(e.media.src)
    if (hit) hit.usedIn.push(e.where)
    else map.set(e.media.src, { ...e, usedIn: [e.where] })
  }
  return [...map.values()]
}

export const fileName = (url: string) => decodeURIComponent(url.split('?')[0].split('/').pop() || url)

/** The editor shares the current draft's media with every photo/video field, so the Library can offer them. */
export const SiteMediaContext = createContext<SiteMediaEntry[]>([])
export const useSiteMedia = () => useContext(SiteMediaContext)

/**
 * What the Library offers: every file the draft uses (with where), then built-in site files
 * that nothing uses right now (e.g. a default photo that was replaced), so they can be put back.
 */
export function libraryEntries(current: SiteMediaEntry[], builtIn: Media[]) {
  const used = uniqueBySrc(current)
  const seen = new Set(used.map((e) => e.media.src))
  const spare = builtIn.filter((m) => m.src && !seen.has(m.src) && (seen.add(m.src), true))
  return [...used, ...spare.map((m) => ({ path: [] as Path, media: m, where: 'Built-in file, not used right now', usedIn: [] as string[] }))]
}
