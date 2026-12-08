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
  [['industries', 'intro'], 'We go deep in three worlds where motion matters most. Tap an industry to see the work.'],
  [['cta', 'body'], 'Tell us what you are building. We will come back within 48 hours with ideas, a plan and an honest quote.'],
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
  return content
}
