import type { Media, SiteContent } from '../../content/types'
import type { Path } from '../path'

/**
 * Google-friendly descriptions ("alt text") and file names, filled in automatically
 * so nothing is ever uploaded or published without one. The person can always rewrite them.
 */

const BRAND = 'The Kinetic Loom'
const PLACE = 'Bengaluru'

/** What each part of the site is, in plain words, for default descriptions. */
const PLACES: Record<string, string> = {
  site: 'Social share image',
  hero: 'Showreel',
  home: 'Behind the scenes',
  about: 'Behind the scenes',
  services: 'Video and photo production',
  work: 'Recent work',
  gallery: 'Gallery clip',
  clients: 'Client logo',
  process: 'Video production process',
  testimonials: 'Client',
  cta: 'On set',
  contact: 'Studio shoot',
  footer: 'Behind the scenes',
}

/** Camera / phone / app names that say nothing about the picture. */
const GENERIC = /^(img|image|dsc[fn]?|dji|pxl|vid|video|mvi|gopr|gp|mov|photo|pic|screenshot|screen[ -]?shot|whatsapp|wa|signal|untitled|copy|final|edit|export|clip|file|new|output|frame|capture|snapchat|insta|ig|reel|\d+)$/i

/** "WWU_3-final-v2.jpg" → "Wwu 3" ; "IMG_2041.HEIC" → "" (meaningless). */
export function wordsFromFileName(name: string) {
  const words = name
    .replace(/\.[^.]+$/, '')
    .replace(/[-_.]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b(the\s+)?kinetic\s+loom\b|\btkl\b/gi, ' ')
    .split(/\s+/)
    .filter((w) => w && !GENERIC.test(w) && !/^(v\d+|\d{4,}|copy|final|edit|export|hd|4k|1080p?|720p?|web|compressed|optimi[sz]ed|phone|mobile|poster)$/i.test(w) && !/^(?=.*\d)[a-z0-9]{6,}$/i.test(w))
  const text = words.join(' ').trim()
  return text.length >= 3 ? text.charAt(0).toUpperCase() + text.slice(1) : ''
}

export function placeName(path: Path) {
  return PLACES[String(path[0])] || 'Photo'
}

/** Default description for a picture at this place on the site, using the file name when it means something. */
export function autoAlt(path: Path, fileName?: string) {
  if (path[0] === 'clients') return '' // logo descriptions come from the client name (see fillMissingAlts)
  const fromName = fileName ? wordsFromFileName(fileName) : ''
  const what = fromName || placeName(path)
  return `${what} by ${BRAND}, ${PLACE}`
}

/** SEO-friendly upload name: real words from the file name, else "the-kinetic-loom-<place>". */
export function uploadName(path: Path, fileName: string) {
  const fromName = wordsFromFileName(fileName)
  return (fromName ? `${fromName} ${BRAND}` : `${BRAND} ${placeName(path)}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

const isMedia = (v: unknown): v is Media => !!v && typeof v === 'object' && 'type' in v && 'src' in v

/** Walks all content and gives every picture/video that has none a sensible description. Returns the new content and how many were filled. */
export function fillMissingAlts(c: SiteContent): { content: SiteContent; filled: number } {
  let filled = 0
  const walk = (v: unknown, path: Path, parent?: Record<string, unknown>): unknown => {
    if (isMedia(v)) {
      if (v.src && !(v.alt || '').trim()) {
        filled++
        const name = path[0] === 'clients' && typeof parent?.name === 'string' ? `${parent.name} logo, a client of ${BRAND}` : autoAlt(path, v.src.split('/').pop())
        return { ...v, alt: name }
      }
      return v
    }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, [...path, i]))
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>
      return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, walk(x, [...path, k], o)]))
    }
    return v
  }
  const content = walk(c, []) as SiteContent
  return { content, filled }
}
