import { useRef, useState } from 'react'
import { fmtBytes, uploadFile } from './api'

/** Full film with sound: uploaded exactly as exported (no compression, sound kept), or a pasted link to an MP4. */
export function FilmField({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pct, setPct] = useState<number | null>(null)
  const [err, setErr] = useState('')
  const [note, setNote] = useState('')

  const onFile = async (file?: File) => {
    if (!file || pct !== null) return
    setErr('')
    setNote('')
    if (file.type !== 'video/mp4') return setErr('Please export the film as an MP4 (H.264). MOV files do not play on many phones.')
    setPct(0)
    try {
      const res = await uploadFile(file, setPct)
      onChange(res.url)
      setNote(`Uploaded with its sound (${fmtBytes(file.size)}).`)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setPct(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-white/70">{label}</span>
        <div className="flex gap-1.5">
          <button type="button" className="adm-btn-sm" onClick={() => inputRef.current?.click()} disabled={pct !== null}>
            Upload
          </button>
          {value && (
            <button type="button" className="adm-btn-sm" onClick={() => onChange('')} disabled={pct !== null}>
              Clear
            </button>
          )}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="video/mp4" className="hidden" aria-label={`${label} file`} onChange={(e) => onFile(e.target.files?.[0])} />
      <input
        className="adm-input font-mono text-xs"
        aria-label={label}
        value={pct !== null ? `Uploading ${pct}%` : value}
        readOnly={pct !== null}
        placeholder="Upload an MP4, or paste a link to one"
        onChange={(e) => onChange(e.target.value.trim())}
      />
      <p className="text-[11px] leading-relaxed text-white/45">MP4 (H.264), 1080p, up to 95 MB. It keeps its sound and only loads when someone opens it. Leave empty if there is no full film: the tile then does not open.</p>
      {note && <p className="text-xs text-emerald-300">{note}</p>}
      {err && <p className="text-xs text-red-300">{err}</p>}
    </div>
  )
}
