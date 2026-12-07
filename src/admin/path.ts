export type Path = (string | number)[]

export function getAt(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), obj)
}

/** Immutable set: returns a new object with value placed at path. */
export function setAt<T>(obj: T, path: Path, value: unknown): T {
  if (!path.length) return value as T
  const [k, ...rest] = path
  const src = obj as unknown as Record<string | number, unknown>
  const copy: Record<string | number, unknown> | unknown[] = Array.isArray(obj) ? [...obj] : { ...src }
  ;(copy as Record<string | number, unknown>)[k] = setAt(src?.[k], rest, value)
  return copy as T
}

export const clone = <T,>(v: T): T => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)))
