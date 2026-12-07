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
