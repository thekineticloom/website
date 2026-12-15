import { useEffect, useRef, useState } from 'react'
import type { Media } from '../content/types'
import { api, type MediaItem } from './api'
import { autoAlt } from './optimise/alt'
import { prepareAndUpload, type Prepared } from './optimise/pipeline'
import type { Path } from './path'
import { BUILT_IN_MEDIA } from './builtInMedia'
import { fileName, libraryEntries, useSiteMedia } from './siteMedia'

const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime,.mov,.m4v'
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,image/heic,image/heif,.heic,.heif'
const ALT_MAX = 125

function Preview({ media }: { media: Media }) {
  if (!media.src) return <div className="flex h-full items-center justify-center text-xs text-white/40">No media</div>
  return media.type === 'video' ? (
    <video key={media.src} src={media.src} poster={media.poster} muted loop autoPlay playsInline className="h-full w-full object-cover" style={{ objectPosition: media.focus }} />
  ) : (
    <img src={media.src} alt={media.alt || ''} className="h-full w-full object-cover" style={{ objectPosition: media.focus }} />
  )
}

interface UploadSlotProps {
  label: string
  value: string | undefined
  accept: string
  kind: 'image' | 'video'
  path: Path
  /** Typed URL, Library pick or Clear. */
  onChange: (url: string) => void
  /** After a dropped/picked file has been optimised and uploaded. */
  onPrepared?: (p: Prepared, file: File) => void
  /** Picked a photo/video already on the site: take all its versions (phone copy, poster) too. */
  onPickMedia?: (m: Media) => void
  /** The field's main photo/video: also makes a phone copy (and a poster for videos). */
  main?: boolean
  optional?: boolean
}

function UploadSlot({ label, value, accept, kind, path, onChange, onPrepared, onPickMedia, main, optional }: UploadSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<{ text: string; pct: number | null } | null>(null)
  const [err, setErr] = useState('')
  const [warn, setWarn] = useState('')
  const [note, setNote] = useState('')
  const [picking, setPicking] = useState(false)
  const [over, setOver] = useState(false)

  const onFile = async (file?: File) => {
    if (!file || status) return
    setErr('')
    setWarn('')
    setNote('')
    setStatus({ text: 'Starting', pct: null })
    try {
      const res = await prepareAndUpload(file, { kind, path, main: !!main }, (text, pct) => setStatus({ text, pct }))
      if (onPrepared) onPrepared(res, file)
      else onChange(res.src)
      setNote(res.note)
      if (res.warning) setWarn(res.warning)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setStatus(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-white/70">
          {label}
          {optional && <span className="text-white/40"> · optional</span>}
        </span>
        <div className="flex gap-1.5">
          <button type="button" className="adm-btn-sm" onClick={() => inputRef.current?.click()} disabled={!!status}>
            Upload
          </button>
          <button type="button" className="adm-btn-sm" onClick={() => setPicking(true)} disabled={!!status}>
            Library
          </button>
          {optional && value && (
            <button type="button" className="adm-btn-sm" onClick={() => onChange('')}>
              Clear
            </button>
          )}
        </div>
      </div>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      <div
        className={`relative rounded-lg ${over ? 'ring-2 ring-sky-400' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          onFile(e.dataTransfer.files?.[0])
        }}
      >
        <input
          className="adm-input pr-2 font-mono text-xs"
          value={status ? `${status.text}${status.pct !== null ? ` ${status.pct}%` : '…'}` : value || ''}
          readOnly={!!status}
          placeholder="Drop a file here, upload, or paste a URL"
          onChange={(e) => onChange(e.target.value)}
        />
        {status && <div className={`absolute bottom-0 left-0 h-0.5 bg-sky-400 transition-all ${status.pct === null ? 'w-full animate-pulse' : ''}`} style={status.pct !== null ? { width: `${status.pct}%` } : undefined} />}
      </div>
      {status && <p className="text-[11px] text-white/50">Keep this tab open: big videos take a minute to compress.</p>}
      {note && <p className="text-xs text-emerald-300">{note}</p>}
      {warn && <p className="text-xs text-amber-300">{warn}</p>}
      {err && <p className="text-xs text-red-300">{err}</p>}
      {picking && (
        <MediaPicker
          kind={kind}
          onClose={() => setPicking(false)}
          onPick={(url, m) => {
            if (m && onPickMedia) onPickMedia(m)
            else onChange(url)
            setPicking(false)
          }}
        />
      )}
    </div>
  )
}

export function MediaField({ value, onChange, label, path }: { value: Media; onChange: (m: Media) => void; label: string; path: Path }) {
  const [open, setOpen] = useState(false)
  const [autoFilled, setAutoFilled] = useState(false)
  // Uploads finish after a wait: always build on the newest value, not the one from when the drop started.
  const latest = useRef(value)
  latest.current = value
  const set = (patch: Partial<Media>) => onChange({ ...latest.current, ...patch })

  /** New main file: replace everything that belonged to the old one, and give it a description if it has none. */
  const onMainPrepared = (p: Prepared, file: File) => {
    const alt = (latest.current.alt || '').trim() ? latest.current.alt : autoAlt(path, file.name) || latest.current.alt
    if (alt !== latest.current.alt) setAutoFilled(true)
    set({ src: p.src, srcMobile: p.srcMobile || '', srcWebm: '', poster: p.poster ?? (latest.current.type === 'video' ? '' : latest.current.poster), posterMobile: '', alt })
  }

  /** Reusing a site photo/video: bring its phone copy, WebM and posters along so nothing mismatches. */
  const onMainPicked = (m: Media) => {
    const cur = latest.current
    set({
      src: m.src,
      srcMobile: m.srcMobile || '',
      srcWebm: m.srcWebm || '',
      poster: m.type === 'video' ? m.poster || '' : cur.poster,
      posterMobile: m.posterMobile || '',
      alt: (cur.alt || '').trim() ? cur.alt : m.alt,
      focus: cur.focus || m.focus,
    })
  }

  const altLen = (value.alt || '').length
  const isLogo = path[0] === 'clients'

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-start gap-3">
        <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg bg-black/50">
          <Preview media={value} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold">{label}</p>
            <div className="flex overflow-hidden rounded-lg border border-white/15 text-xs">
              {(['image', 'video'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set({ type: t })}
                  className={`px-2.5 py-1 ${value.type === t ? 'bg-white text-black' : 'text-white/70 hover:bg-white/10'}`}
                >
                  {t === 'image' ? 'Photo' : 'Video'}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 truncate font-mono text-[11px] text-white/45">{value.src || 'empty'}</p>
          {value.src && !(value.alt || '').trim() && <p className="mt-0.5 text-[11px] text-amber-300">No description yet (one is added for you when you publish)</p>}
          <button type="button" className="mt-1 text-xs text-sky-300 hover:underline" onClick={() => setOpen((o) => !o)}>
            {open ? 'Close' : 'Change'}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
          <p className="text-[11px] leading-relaxed text-white/50">
            Drop any photo or video: it is shrunk and converted in your browser before upload (photos → WebP, videos → MP4 1080p without sound), and a lighter phone copy is made for you.
          </p>
          {value.type === 'video' ? (
            <>
              <UploadSlot main kind="video" path={path} label="Video" accept={VIDEO_ACCEPT} value={value.src} onChange={(src) => set({ src })} onPrepared={onMainPrepared} onPickMedia={onMainPicked} />
              <UploadSlot kind="image" path={path} label="Poster image (made for you, shows instantly)" accept={IMAGE_ACCEPT} value={value.poster} onChange={(poster) => set({ poster })} />
              <UploadSlot kind="video" path={path} label="Phone version (made for you; or drop a portrait cut)" optional accept={VIDEO_ACCEPT} value={value.srcMobile} onChange={(srcMobile) => set({ srcMobile })} />
              <UploadSlot kind="video" path={path} label="WebM version" optional accept="video/webm" value={value.srcWebm} onChange={(srcWebm) => set({ srcWebm })} />
              <p className="text-[11px] leading-relaxed text-white/45">A new video replaces its old phone copy and WebM so they never mismatch. Videos always play muted and looped.</p>
            </>
          ) : (
            <>
              <UploadSlot main={!isLogo} kind="image" path={path} label="Photo" accept={IMAGE_ACCEPT} value={value.src} onChange={(src) => set({ src })} onPrepared={onMainPrepared} onPickMedia={isLogo ? undefined : onMainPicked} />
              {!isLogo && <UploadSlot kind="image" path={path} label="Phone version (made for you)" optional accept={IMAGE_ACCEPT} value={value.srcMobile} onChange={(srcMobile) => set({ srcMobile })} />}
            </>
          )}
          <label className="block">
            <span className="flex items-baseline justify-between text-xs font-medium text-white/70">
              <span>Description for Google & screen readers</span>
              <span className={altLen > ALT_MAX ? 'text-amber-300' : 'text-white/40'}>
                {altLen}/{ALT_MAX}
              </span>
            </span>
            <input
              className="adm-input mt-1"
              value={value.alt || ''}
              onChange={(e) => {
                setAutoFilled(false)
                set({ alt: e.target.value })
              }}
              placeholder={isLogo ? 'e.g. Fuse logo' : 'e.g. Athlete lifting weights in a dark gym, shot by The Kinetic Loom'}
            />
            <span className="mt-1 block text-[11px] text-white/45">
              {autoFilled
                ? 'Filled in for you from the file name. Better: say what is in the shot in a few words.'
                : 'Say what is in the shot, like you would to someone on the phone. Mention the brand or place when it fits; no keyword lists.'}
            </span>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-white/70">Crop focus</span>
            <select className="adm-input mt-1" value={value.focus || '50% 50%'} onChange={(e) => set({ focus: e.target.value })}>
              {[
                ['50% 50%', 'Center'],
                ['50% 20%', 'Top'],
                ['50% 35%', 'Upper middle'],
                ['50% 80%', 'Bottom'],
                ['25% 50%', 'Left'],
                ['75% 50%', 'Right'],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
              {value.focus && !['50% 50%', '50% 20%', '50% 35%', '50% 80%', '25% 50%', '75% 50%'].includes(value.focus) && <option value={value.focus}>{value.focus}</option>}
            </select>
          </label>
        </div>
      )}
    </div>
  )
}

export function MediaPicker({ kind, onPick, onClose }: { kind?: 'image' | 'video'; onPick: (url: string, media?: Media) => void; onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null)
  const [err, setErr] = useState('')
  const [source, setSource] = useState<'site' | 'uploads'>('site')
  const siteMedia = useSiteMedia()
  useEffect(() => {
    api
      .media()
      .then((r) => setItems(r.items))
      .catch((e) => setErr(e.message))
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const uploads = (items || []).filter((i) => !kind || i.contentType.startsWith(kind))
  const onSite = libraryEntries(siteMedia, BUILT_IN_MEDIA).filter((e) => !kind || e.media.type === kind)
  const thumb = (url: string, video: boolean, poster?: string) =>
    video ? <video src={url} poster={poster} muted preload="metadata" className="h-full w-full object-cover" /> : <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-2xl border border-white/10 bg-[#0d111c] p-5" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Media library">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex overflow-hidden rounded-lg border border-white/15 text-xs">
            {(
              [
                ['site', `On the site now (${onSite.length})`],
                ['uploads', `Your uploads${items ? ` (${uploads.length})` : ''}`],
              ] as const
            ).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setSource(k)} className={`px-3 py-1.5 ${source === k ? 'bg-white text-black' : 'text-white/70 hover:bg-white/10'}`}>
                {l}
              </button>
            ))}
          </div>
          <button type="button" className="adm-btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        {source === 'site' ? (
          <>
            {onSite.length === 0 && <p className="text-sm text-white/60">No {kind ? `${kind}s` : 'files'} on the site yet.</p>}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {onSite.map((e) => (
                <button key={e.media.src} type="button" onClick={() => onPick(e.media.src, e.media)} className="group overflow-hidden rounded-lg border border-white/10 text-left hover:border-sky-400">
                  <div className="aspect-video bg-black">{thumb(e.media.src, e.media.type === 'video', e.media.poster)}</div>
                  <p className="truncate px-2 pt-1 text-[11px] text-white/80">{fileName(e.media.src)}</p>
                  <p className="truncate px-2 pb-1 text-[10px] text-white/45" title={e.usedIn.join('\n') || e.where}>
                    {e.usedIn[0] ?? e.where}
                    {e.usedIn.length > 1 ? ` +${e.usedIn.length - 1}` : ''}
                  </p>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {err && <p className="text-sm text-red-300">{err}</p>}
            {!items && !err && <p className="text-sm text-white/60">Loading…</p>}
            {items && uploads.length === 0 && <p className="text-sm text-white/60">No {kind ? `${kind}s` : 'files'} uploaded yet.</p>}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {uploads.map((i) => (
                <button key={i.key} type="button" onClick={() => onPick(i.url)} className="group overflow-hidden rounded-lg border border-white/10 text-left hover:border-sky-400">
                  <div className="aspect-video bg-black">{thumb(i.url, i.contentType.startsWith('video'))}</div>
                  <p className="truncate px-2 py-1 text-[11px] text-white/60">{i.key.split('/').pop()}</p>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
