import { fmtBytes, MAX_UPLOAD, uploadFile } from '../api'
import type { Path } from '../path'
import { uploadName } from './alt'
import { isHeic, optimiseImage } from './image'
import { canOptimiseVideo, optimiseVideo } from './video'

/** What one drop produced, ready to put into a photo/video field. */
export interface Prepared {
  src: string
  srcMobile?: string
  poster?: string
  /** Plain-words summary shown under the field ("12 MB → 2 MB…"). */
  note: string
  /** Something the person should know (e.g. the video could not be compressed here). */
  warning?: string
}

export type Status = (text: string, pct: number | null) => void

/** Grab a frame from a video file → JPG, so every uploaded video gets a poster automatically. */
export function posterFromVideo(file: File): Promise<File | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.src = url
    let finished = false
    const done = (f: File | null) => {
      if (finished) return
      finished = true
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

const FREE_HELP =
  'Free ways to shrink it first: HandBrake (handbrake.fr, preset "Web → Creator 1080p"), or on a Mac right-click the file → Encode Selected Video Files → 1080p.'

async function send(file: File, label: string, status: Status) {
  status(`Uploading ${label}`, 0)
  const res = await uploadFile(file, (p) => status(`Uploading ${label}`, p))
  return res.url
}

/**
 * Optimise a dropped file in the browser, then upload it (plus its phone copy and poster).
 * `main` = the field's main photo/video, which also gets a phone copy and (for video) a poster.
 */
export async function prepareAndUpload(file: File, opts: { kind: 'image' | 'video'; path: Path; main: boolean }, status: Status): Promise<Prepared> {
  const name = uploadName(opts.path, file.name)
  const looksVideo = file.type.startsWith('video/') || /\.(mov|mp4|m4v|webm)$/i.test(file.name)

  if (!looksVideo) {
    if (!file.type.startsWith('image/') && !isHeic(file)) throw new Error('That is not a photo or video file.')
    status('Optimising photo', null)
    const img = await optimiseImage(file, { phoneCopy: opts.main, name })
    const src = await send(img.main, 'photo', status)
    const srcMobile = img.phone ? await send(img.phone, 'phone copy', status) : undefined
    return { src, srcMobile, note: img.note }
  }

  // Video
  let main: File = file
  let phone: File | undefined
  let note = ''
  let warning: string | undefined
  const webm = file.type === 'video/webm'
  if (!webm && (await canOptimiseVideo())) {
    try {
      const out = await optimiseVideo(file, (p, step) => status(step, p), { phoneCopy: opts.main, name })
      main = out.main
      phone = out.phone
      note = out.note
    } catch (e) {
      warning = `Could not compress this video in the browser (${(e as Error).message}). Uploading it as it is.`
    }
  } else if (!webm) {
    warning = 'This browser cannot compress videos. Use the latest Chrome or Safari, or the video is uploaded as it is.'
  }
  if (main === file) {
    if (file.size > MAX_UPLOAD) throw new Error(`This video is ${fmtBytes(file.size)}, over the 95 MB limit. ${FREE_HELP}`)
    if (file.type === 'video/quicktime') warning = `${warning ? warning + ' ' : ''}MOV files may not play in Chrome or on Android. ${FREE_HELP}`
    else if (file.size > 25 * 1048576) warning = `${warning ? warning + ' ' : ''}This video is ${fmtBytes(file.size)}; background loops load best under 8 MB. ${FREE_HELP}`
    note = note || `Uploaded as it is (${fmtBytes(file.size)}).`
  }

  const src = await send(main, 'video', status)
  const srcMobile = phone ? await send(phone, 'phone copy', status) : undefined
  let poster: string | undefined
  if (opts.main) {
    status('Making poster image', null)
    const frame = await posterFromVideo(main)
    if (frame) {
      try {
        const small = await optimiseImage(frame, { phoneCopy: false, name: `${name}-poster` })
        poster = await send(small.main, 'poster', status)
      } catch {
        /* keep going without a poster */
      }
    }
  }
  return { src, srcMobile, poster, note, warning }
}
