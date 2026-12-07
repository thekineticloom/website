import { useEffect, useRef, useState } from 'react'
import type { Media } from '../content/types'
import { api, fmtBytes, uploadFile, type MediaItem } from './api'

const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime'
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif'

/** Grab a frame from a local video file → JPG, so every uploaded video gets a poster automatically. */
async function posterFromVideo(file: File): Promise<File | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.src = url
    const done = (f: File | null) => {
      URL.revokeObjectURL(url)
      resolve(f)
    }
    v.onerror = () => done(null)
    v.onloadeddata = () => {
      v.currentTime = Math.min(0.1, (v.duration || 1) / 10)
    }
    v.onseeked = () => {
      const scale = Math.min(1, 1920 / (v.videoWidth || 1920))
      const c = document.createElement('canvas')
      c.width = Math.round(v.videoWidth * scale)
      c.height = Math.round(v.videoHeight * scale)
      c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height)
      c.toBlob((b) => done(b ? new File([b], file.name.replace(/\.[^.]+$/, '') + '-poster.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', 0.82)
    }
    window.setTimeout(() => done(null), 15000)
  })
}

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
  onChange: (url: string) => void
  onUploadedFile?: (file: File, url: string) => void
  kind: 'image' | 'video'
  optional?: boolean
}

function UploadSlot({ label, value, accept, onChange, onUploadedFile, kind, optional }: UploadSlotProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pct, setPct] = useState<number | null>(null)
  const [err, setErr] = useState('')
  const [warn, setWarn] = useState('')
  const [picking, setPicking] = useState(false)

  const onFile = async (file?: File) => {
    if (!file) return
    setErr('')
    setWarn('')
    if (file.type === 'video/quicktime') setWarn('MOV files may not play in Chrome/Firefox. Converting to MP4 (H.264) is strongly recommended.')
    else if (kind === 'video' && file.size > 25 * 1048576) setWarn(`This video is ${fmtBytes(file.size)}. Background loops load best under ~8 MB — see the compression guide.`)
    else if (kind === 'image' && file.size > 3 * 1048576) setWarn(`This photo is ${fmtBytes(file.size)}. Resize to ~2000px wide JPG/WebP for faster loading.`)
    setPct(0)
    try {
      const res = await uploadFile(file, setPct)
      onChange(res.url)
      onUploadedFile?.(file, res.url)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setPct(null)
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
          <button type="button" className="adm-btn-sm" onClick={() => inputRef.current?.click()} disabled={pct !== null}>
            {pct !== null ? `Uploading ${pct}%` : 'Upload'}
          </button>
          <button type="button" className="adm-btn-sm" onClick={() => setPicking(true)}>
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
        className="relative"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          onFile(e.dataTransfer.files?.[0])
        }}
      >
        <input className="adm-input pr-2 font-mono text-xs" value={value || ''} placeholder="Drop a file here, upload, or paste a URL" onChange={(e) => onChange(e.target.value)} />
        {pct !== null && <div className="absolute bottom-0 left-0 h-0.5 bg-sky-400 transition-all" style={{ width: `${pct}%` }} />}
      </div>
      {warn && <p className="text-xs text-amber-300">{warn}</p>}
      {err && <p className="text-xs text-red-300">{err}</p>}
      {picking && (
        <MediaPicker
          kind={kind}
          onClose={() => setPicking(false)}
          onPick={(url) => {
            onChange(url)
            setPicking(false)
          }}
        />
      )}
    </div>
  )
}

export function MediaField({ value, onChange, label }: { value: Media; onChange: (m: Media) => void; label: string }) {
  const [open, setOpen] = useState(false)
  const set = (patch: Partial<Media>) => onChange({ ...value, ...patch })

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
          <button type="button" className="mt-1 text-xs text-sky-300 hover:underline" onClick={() => setOpen((o) => !o)}>
            {open ? 'Close' : 'Change'}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
          {value.type === 'video' ? (
            <>
              <UploadSlot
                kind="video"
                label="Video (MP4)"
                accept={VIDEO_ACCEPT}
                value={value.src}
                onChange={(src) => set({ src })}
                onUploadedFile={async (file, src) => {
                  onChange({ ...value, src, srcWebm: '' })
                  // Auto-make a poster so there's never a blank frame
                  const poster = await posterFromVideo(file)
                  if (!poster) return
                  try {
                    const res = await uploadFile(poster, () => {})
                    onChange({ ...value, src, srcWebm: '', poster: res.url })
                  } catch {
                    /* keep going without */
                  }
                }}
              />
              <UploadSlot kind="image" label="Poster image (shows instantly)" accept={IMAGE_ACCEPT} value={value.poster} onChange={(poster) => set({ poster })} />
              <UploadSlot kind="video" label="WebM version" optional accept="video/webm" value={value.srcWebm} onChange={(srcWebm) => set({ srcWebm })} />
              <UploadSlot kind="video" label="Phone version (portrait / lighter)" optional accept={VIDEO_ACCEPT} value={value.srcMobile} onChange={(srcMobile) => set({ srcMobile })} />
              <p className="text-[11px] leading-relaxed text-white/45">
                Uploading a new MP4 clears the old WebM so they never mismatch. Videos always play muted and looped.
              </p>
            </>
          ) : (
            <UploadSlot kind="image" label="Photo" accept={IMAGE_ACCEPT} value={value.src} onChange={(src) => set({ src })} />
          )}
          <label className="block">
            <span className="text-xs font-medium text-white/70">Description (for accessibility & Google)</span>
            <input className="adm-input mt-1" value={value.alt || ''} onChange={(e) => set({ alt: e.target.value })} placeholder="e.g. Athlete lifting in a dark gym" />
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

export function MediaPicker({ kind, onPick, onClose }: { kind?: 'image' | 'video'; onPick: (url: string) => void; onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    api
      .media()
      .then((r) => setItems(r.items))
      .catch((e) => setErr(e.message))
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const list = (items || []).filter((i) => !kind || i.contentType.startsWith(kind))
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-2xl border border-white/10 bg-[#0d111c] p-5" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Media library">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Choose from your uploads</h3>
          <button type="button" className="adm-btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        {err && <p className="text-sm text-red-300">{err}</p>}
        {!items && !err && <p className="text-sm text-white/60">Loading…</p>}
        {items && list.length === 0 && <p className="text-sm text-white/60">No {kind ? `${kind}s` : 'files'} uploaded yet.</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {list.map((i) => (
            <button key={i.key} type="button" onClick={() => onPick(i.url)} className="group overflow-hidden rounded-lg border border-white/10 text-left hover:border-sky-400">
              <div className="aspect-video bg-black">
                {i.contentType.startsWith('video') ? (
                  <video src={i.url} muted preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <img src={i.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                )}
              </div>
              <p className="truncate px-2 py-1 text-[11px] text-white/60">{i.key.split('/').pop()}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
