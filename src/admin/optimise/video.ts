/**
 * Compresses a dropped video in the browser before upload, for free, using the computer's own video chip
 * (WebCodecs, through the Mediabunny library, loaded only when a video is dropped).
 *  - Converted to MP4 (H.264), which plays on every phone and browser (iPhone HEVC/MOV files often don't).
 *  - Scaled to 1920 px on the long side, max 30 frames a second, sound removed (site videos are always muted).
 *  - A lighter 960 px phone copy is made too.
 * If the browser can't do it (very old browser), the caller falls back to uploading the file as it is.
 */

export const VIDEO_LONG_SIDE = 1920
export const VIDEO_PHONE_LONG_SIDE = 960

export interface OptimisedVideo {
  main: File
  phone?: File
  note: string
}

const mb = (n: number) => `${(n / 1048576).toFixed(1)} MB`

async function convert(file: File, longSide: number, onProgress: (p: number) => void): Promise<{ blob: Blob; width: number; height: number }> {
  const mbny = await import('mediabunny')
  const input = new mbny.Input({ source: new mbny.BlobSource(file), formats: mbny.ALL_FORMATS })
  const track = await input.getPrimaryVideoTrack()
  if (!track) throw new Error('No video found in this file.')
  const w = track.displayWidth
  const h = track.displayHeight
  const scale = Math.min(1, longSide / Math.max(w, h))
  // Even numbers keep every encoder happy.
  const width = Math.max(2, Math.round((w * scale) / 2) * 2)
  const height = Math.max(2, Math.round((h * scale) / 2) * 2)
  let fps = 30
  try {
    fps = (await track.computePacketStats(120)).averagePacketRate || 30
  } catch {
    /* keep 30 */
  }

  const target = new mbny.BufferTarget()
  const output = new mbny.Output({ format: new mbny.Mp4OutputFormat({ fastStart: 'in-memory' }), target })
  const conversion = await mbny.Conversion.init({
    input,
    output,
    video: {
      codec: 'avc',
      width,
      height,
      fit: 'fill',
      quality: mbny.QUALITY_MEDIUM,
      frameRate: fps > 31 ? 30 : undefined,
      keyFrameInterval: 2,
      forceTranscode: true,
    },
    audio: { discard: true },
  })
  if (!conversion.isValid) throw new Error('This browser cannot convert this video.')
  conversion.onProgress = (p) => onProgress(p)
  await conversion.execute()
  const buf = target.buffer
  if (!buf) throw new Error('Video conversion produced nothing.')
  return { blob: new Blob([buf], { type: 'video/mp4' }), width, height }
}

/** True when this browser can make H.264 MP4s itself. */
export async function canOptimiseVideo() {
  if (typeof VideoEncoder === 'undefined' || typeof VideoDecoder === 'undefined') return false
  try {
    const { canEncodeVideo } = await import('mediabunny')
    return await canEncodeVideo('avc')
  } catch {
    return false
  }
}

export async function optimiseVideo(file: File, onProgress: (pct: number, step: string) => void, opts: { phoneCopy?: boolean; name?: string } = {}): Promise<OptimisedVideo> {
  const name = opts.name || file.name.replace(/\.[^.]+$/, '')
  const withPhone = opts.phoneCopy !== false
  const mainShare = withPhone ? 0.7 : 1
  const big = await convert(file, VIDEO_LONG_SIDE, (p) => onProgress(Math.round(p * mainShare * 100), 'Compressing video'))

  // If the original was already a small MP4 and ours isn't smaller, keep the original.
  const keepOriginal = file.type === 'video/mp4' && big.blob.size >= file.size
  const main = keepOriginal ? file : new File([big.blob], `${name}.mp4`, { type: 'video/mp4' })

  let phone: File | undefined
  if (withPhone && Math.max(big.width, big.height) > VIDEO_PHONE_LONG_SIDE * 1.15) {
    try {
      const small = await convert(main, VIDEO_PHONE_LONG_SIDE, (p) => onProgress(Math.round((mainShare + p * (1 - mainShare)) * 100), 'Making phone copy'))
      phone = new File([small.blob], `${name}-phone.mp4`, { type: 'video/mp4' })
    } catch {
      /* phone copy is optional */
    }
  }
  const note = keepOriginal
    ? `Already optimised (${mb(file.size)}), uploaded as it is${phone ? `, plus a ${mb(phone.size)} phone copy` : ''}.`
    : `Optimised: ${mb(file.size)} → ${mb(main.size)} (MP4, ${big.width}×${big.height}, no sound)${phone ? `, plus a ${mb(phone.size)} phone copy` : ''}.`
  return { main, phone, note }
}
