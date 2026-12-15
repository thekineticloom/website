/** Deep-merge published content over defaults so new fields added in code never come out blank. Arrays are replaced wholesale. */
export function mergeContent<T>(defaults: T, override: unknown): T {
  if (override === undefined || override === null) return defaults
  if (Array.isArray(defaults)) return (Array.isArray(override) ? override : defaults) as T
  if (isObj(defaults) && isObj(override)) {
    const out: Record<string, unknown> = { ...defaults }
    for (const key of Object.keys(override)) {
      out[key] = key in defaults ? mergeContent((defaults as Record<string, unknown>)[key], override[key]) : override[key]
    }
    return out as T
  }
  return (typeof override === typeof defaults ? override : defaults) as T
}

export const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Old default wording that was published before we changed it: swap in the new default. */
const RETIRED: Array<[string[], string]> = [
  [['cta', 'body'], 'Tell us what you are building. We will come back within 48 hours with ideas, a plan and an honest quote.'],
  [['site', 'description'], 'The Kinetic Loom is a video production agency crafting cinematic videography, photography and scroll-stopping carousels for fitness brands, small businesses and motorsport.'],
  [['contact', 'body'], 'Share a few details and we will reply within two working days. Prefer email? Tap the address to write to us or copy it.'],
]
export function upgradeContent<T>(content: T, defaults: T): T {
  for (const [path, oldText] of RETIRED) {
    let node = content as unknown as Record<string, unknown>
    let def = defaults as unknown as Record<string, unknown>
    for (const k of path.slice(0, -1)) {
      node = node?.[k] as Record<string, unknown>
      def = def?.[k] as Record<string, unknown>
    }
    const last = path[path.length - 1]
    if (node && def && typeof node[last] === 'string' && (node[last] as string).trim() === oldText) node[last] = def[last]
  }
  // Old default home background (a photo) that was published before the shared video: swap in the new default.
  const c = content as unknown as { home?: { background?: { src?: string } } }
  const d = defaults as unknown as { home?: { background?: unknown } }
  if (c.home?.background?.src === '/media/images/fitness-back.jpg' && d.home?.background) (c.home as Record<string, unknown>).background = d.home.background
  upgradeToGallery(content as unknown as Record<string, unknown>, defaults as unknown as Record<string, unknown>)
  // Dec 2026: Our Process uses the home hero video. Swap out the old coffee-foam loop if it was published.
  const cp = content as unknown as { process?: { background?: { src?: string } }; hero?: { background?: unknown } }
  if (cp.process?.background?.src === '/media/videos/process.mp4') cp.process.background = { ...((cp.hero?.background ?? (defaults as unknown as { hero: { background: object } }).hero.background) as object) } as { src?: string }
  return content
}

/** Placeholder photos the "Ready to work with us?" band used before the WWU photos. */
const OLD_CTA_PHOTOS = new Set(['/media/images/tripod.jpg', '/media/images/fitness-pose.jpg', '/media/images/gym-frame.jpg', '/media/images/motorsport.jpg', '/media/images/fitness-back.jpg', '/media/posters/play.jpg'])

/**
 * Dec 2026: Industries pages were replaced by the Gallery.
 * Drops the old industries section from published content, points old /industries links at /gallery,
 * swaps the old "3 Core industries" stat and the old placeholder band photos for the new defaults.
 */
function upgradeToGallery(c: Record<string, unknown>, d: Record<string, unknown>) {
  delete c.industries
  const fixLinks = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(fixLinks)
    if (!isObj(node)) return
    for (const [k, v] of Object.entries(node)) {
      if (k === 'href' && typeof v === 'string' && /^\/industries(\/|$)/.test(v.trim())) node[k] = '/gallery'
      else fixLinks(v)
    }
  }
  fixLinks(c)
  const about = c.about as { stats?: Array<{ value: string; label: string }> } | undefined
  const defStats = (d.about as { stats?: Array<{ value: string; label: string }> } | undefined)?.stats
  about?.stats?.forEach((st, i) => {
    if (st?.label?.trim() === 'Core industries' && defStats?.[i]) about.stats![i] = { ...defStats[i] }
  })
  const cta = c.cta as { photos?: Array<{ src?: string }> } | undefined
  const defPhotos = (d.cta as { photos?: unknown[] } | undefined)?.photos
  if (cta?.photos?.length && defPhotos && cta.photos.every((p) => OLD_CTA_PHOTOS.has(p?.src ?? ''))) cta.photos = defPhotos.map((p) => ({ ...(p as object) }))
}
