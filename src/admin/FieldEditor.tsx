import { useState } from 'react'
import type { Media } from '../content/types'
import { siteConfig } from '../config/site.config'
import { PROCESS_ICONS, ProcessGlyph } from '../components/ui/Icons'
import { FilmField } from './FilmField'
import { MediaField } from './MediaField'
import { HINTS, isLongText, labelFor } from './labels'
import { clone, getAt, type Path } from './path'

const isMedia = (v: unknown): v is Media => !!v && typeof v === 'object' && 'type' in v && 'src' in v
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

const ROUTES = ['/', '/about', '/what-we-do', '/gallery', '/process', '/contact', '/contact#form', 'whatsapp']

interface Props {
  value: unknown
  path: Path
  onChange: (path: Path, value: unknown) => void
}

function itemTitle(v: unknown, i: number) {
  if (typeof v === 'string') return v.slice(0, 60) || `#${i + 1}`
  if (isObj(v)) {
    const t = v.title || v.business || v.label || v.name || v.value || (typeof v.quote === 'string' ? v.quote.slice(0, 50) + '…' : '') || (typeof v.alt === 'string' ? v.alt.slice(0, 50) : '')
    if (t) return `${i + 1}. ${String(t)}`
  }
  return `Item ${i + 1}`
}

const NO_PHOTO: Media = { type: 'image', src: '', alt: '' }
/** Blank new items for lists that have no default items to copy (or whose defaults should not be copied). */
const NEW_ITEMS: Record<string, unknown> = {
  'gallery.clips': { title: '', category: '', kind: '', summary: '', film: '', preview: { type: 'video', src: '', alt: '' } },
  'caseStudies.items': { business: '', problem: '', made: '', result: '', period: '', film: '', photo: NO_PHOTO },
  'packages.items': { name: '', suits: '', includes: [''], button: { label: 'WhatsApp us', href: 'whatsapp' } },
  'testimonials.items': { quote: '', role: '', photo: NO_PHOTO },
}
const CHOICES: Record<string, string[]> = {
  category: ['', 'Fitness', 'Sports', 'Automotive', 'Food & drink', 'Fashion & beauty', 'Real estate', 'Events', 'Business', 'Other'],
  kind: ['', 'Client work', 'Concept work'],
}

/** Template for a new list item: a blank one if listed above, else the first default item at the same place, else a copy of the last one. */
function newItemFor(path: Path, list: unknown[]) {
  const generic = path.map((p) => (typeof p === 'number' ? 0 : p))
  const blank = NEW_ITEMS[path.join('.')]
  if (blank) return clone(blank)
  const fromDefaults = getAt(siteConfig, [...generic, 0])
  const base = fromDefaults !== undefined ? fromDefaults : list[list.length - 1]
  const item = clone(base ?? '')
  if (isObj(item)) {
    const suffix = Math.random().toString(36).slice(2, 6)
    if (typeof item.id === 'string') item.id = `${item.id}-${suffix}`
    if (typeof item.slug === 'string') item.slug = `${item.slug}-${suffix}`
    if (typeof item.title === 'string') item.title = `New ${String(item.title)}`
  }
  return item
}

export function FieldEditor({ value, path, onChange }: Props) {
  const key = path[path.length - 1]
  const label = labelFor(key ?? '')
  const hint = typeof key === 'string' ? HINTS[key] : undefined

  if (isMedia(value)) return <MediaField label={label} value={value} path={path} onChange={(m) => onChange(path, m)} />

  if (Array.isArray(value)) return <ListEditor value={value} path={path} onChange={onChange} />

  if (isObj(value)) {
    const entries = Object.entries(value)
    const isLink = entries.length === 2 && 'label' in value && 'href' in value
    return (
      <fieldset className={isLink ? 'grid gap-2 sm:grid-cols-2' : 'space-y-4'}>
        {path.length > 1 && typeof key === 'string' && <legend className="mb-2 text-sm font-semibold text-white/90">{label}</legend>}
        {entries.map(([k, v]) => (
          <FieldEditor key={k} value={v} path={[...path, k]} onChange={onChange} />
        ))}
      </fieldset>
    )
  }

  const id = `f-${path.join('-')}`

  if (typeof value === 'boolean') {
    return (
      <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2">
        <span className="text-sm">{label}</span>
        <input id={id} type="checkbox" checked={value} onChange={(e) => onChange(path, e.target.checked)} className="h-5 w-5 accent-sky-400" />
      </label>
    )
  }

  if (typeof value === 'number') {
    return (
      <Field id={id} label={label} hint={hint}>
        <input id={id} type="number" min={1} className="adm-input" value={value} onChange={(e) => onChange(path, Number(e.target.value) || 0)} />
      </Field>
    )
  }

  if (key === 'icon') {
    return (
      <Field id={id} label={label} hint={hint}>
        <div className="flex flex-wrap gap-1.5">
          {PROCESS_ICONS.map((ic) => (
            <button
              key={ic}
              type="button"
              title={ic}
              onClick={() => onChange(path, ic)}
              className={`flex h-11 w-11 items-center justify-center rounded-full border ${value === ic ? 'border-sky-400 bg-sky-400/20' : 'border-white/15 hover:bg-white/10'}`}
            >
              <ProcessGlyph icon={ic} className="h-5 w-5" />
            </button>
          ))}
        </div>
      </Field>
    )
  }

  const str = String(value ?? '')
  if (key === 'film') return <FilmField label={label} value={str} onChange={(v) => onChange(path, v)} />

  if (typeof key === 'string' && CHOICES[key]) {
    return (
      <Field id={id} label={label} hint={hint}>
        <select id={id} className="adm-input" value={str} onChange={(e) => onChange(path, e.target.value)}>
          {CHOICES[key].map((c) => (
            <option key={c} value={c}>
              {c || 'Not set'}
            </option>
          ))}
        </select>
      </Field>
    )
  }

  if (isLongText(path)) {
    return (
      <Field id={id} label={label} hint={hint}>
        <textarea id={id} className="adm-input min-h-24 resize-y leading-relaxed" rows={Math.min(8, Math.max(3, Math.ceil(str.length / 70)))} value={str} onChange={(e) => onChange(path, e.target.value)} />
      </Field>
    )
  }

  return (
    <Field id={id} label={label} hint={hint}>
      <input
        id={id}
        className="adm-input"
        value={str}
        list={key === 'href' ? 'adm-routes' : undefined}
        type={key === 'email' ? 'email' : 'text'}
        onChange={(e) => {
          let v = e.target.value
          if (key === 'slug' || key === 'id') v = v.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
          onChange(path, v)
        }}
      />
      {key === 'href' && (
        <datalist id="adm-routes">
          {ROUTES.map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>
      )}
    </Field>
  )
}

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-white/70">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] leading-relaxed text-white/45">{hint}</p>}
    </div>
  )
}

function ListEditor({ value, path, onChange }: { value: unknown[]; path: Path; onChange: Props['onChange'] }) {
  const key = path[path.length - 1]
  const simple = value.every((v) => typeof v === 'string')
  const [open, setOpen] = useState<number | null>(value.length === 1 ? 0 : null)

  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(path, next)
    if (open === i) setOpen(j)
  }
  const remove = (i: number) => {
    if (!window.confirm('Remove this item? (You can still discard changes before publishing.)')) return
    onChange(
      path,
      value.filter((_, n) => n !== i),
    )
    setOpen(null)
  }
  const add = () => {
    onChange(path, [...value, simple ? '' : newItemFor(path, value)])
    setOpen(value.length)
  }
  const duplicate = (i: number) => {
    const copy = clone(value[i])
    if (isObj(copy)) {
      const s = Math.random().toString(36).slice(2, 6)
      if (typeof copy.id === 'string') copy.id = `${copy.id}-${s}`
      if (typeof copy.slug === 'string') copy.slug = `${copy.slug}-${s}`
    }
    const next = [...value]
    next.splice(i + 1, 0, copy)
    onChange(path, next)
  }

  const Controls = ({ i }: { i: number }) => (
    <div className="flex shrink-0 gap-1">
      <button type="button" className="adm-icon" onClick={() => move(i, -1)} aria-label="Move up" disabled={i === 0}>
        ↑
      </button>
      <button type="button" className="adm-icon" onClick={() => move(i, 1)} aria-label="Move down" disabled={i === value.length - 1}>
        ↓
      </button>
      {!simple && (
        <button type="button" className="adm-icon" onClick={() => duplicate(i)} aria-label="Duplicate">
          ⧉
        </button>
      )}
      <button type="button" className="adm-icon hover:bg-red-500/30" onClick={() => remove(i)} aria-label="Remove">
        ✕
      </button>
    </div>
  )

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-white/90">
        {labelFor(key ?? '')} <span className="font-normal text-white/40">({value.length})</span>
      </p>
      {typeof key === 'string' && HINTS[key] && <p className="-mt-1 mb-2 text-[11px] leading-relaxed text-white/45">{HINTS[key]}</p>}
      <div className="space-y-2">
        {value.map((item, i) =>
          simple ? (
            <div key={i} className="flex items-start gap-2">
              {isLongText(path) ? (
                <textarea className="adm-input min-h-20 flex-1 resize-y" value={String(item)} onChange={(e) => onChange([...path, i], e.target.value)} />
              ) : (
                <input className="adm-input flex-1" value={String(item)} onChange={(e) => onChange([...path, i], e.target.value)} />
              )}
              <Controls i={i} />
            </div>
          ) : (
            <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02]">
              <div className="flex items-center gap-2 p-2 pl-3">
                <button type="button" className="min-h-9 flex-1 truncate text-left text-sm font-medium" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                  <span className="mr-2 inline-block w-3 text-white/40">{open === i ? '▾' : '▸'}</span>
                  {itemTitle(item, i)}
                </button>
                <Controls i={i} />
              </div>
              {open === i && (
                <div className="border-t border-white/10 p-3">
                  <FieldEditor value={item} path={[...path, i]} onChange={onChange} />
                </div>
              )}
            </div>
          ),
        )}
      </div>
      <button type="button" className="adm-btn-sm mt-2" onClick={add}>
        + Add {simple ? 'line' : 'item'}
      </button>
    </div>
  )
}
