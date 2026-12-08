/**
 * Shrinks a dropped photo in the browser before it is uploaded (free, nothing leaves the computer until it's small).
 *  - Big photos are scaled down (2400 px long side for the site, 1280 px phone copy).
 *  - Saved as WebP (or JPG where the browser can't make WebP, e.g. some Safari versions); see-through PNGs stay see-through.
 *  - Camera data (GPS location, camera model) is removed because only the pixels are copied.
 *  - iPhone HEIC photos are converted where the browser can read them (Safari can).
 * GIFs are left alone (they may be animated).
 */

export const MAIN_LONG_SIDE = 2400
export const PHONE_LONG_SIDE = 1280
const QUALITY = 0.8

export interface OptimisedImage {
  main: File
  /** Lighter copy for phones (only made when the photo is big enough to need one). */
  phone?: File
  width: number
  height: number
  note: string
}

export const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name)

/** Decode any image the browser understands (uses <img>, which also applies the phone's rotation). */
function decode(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(
        new Error(
          isHeic(file)
            ? 'This browser cannot read iPhone HEIC photos. Open the editor in Safari, or on the iPhone set Settings → Camera → Formats → Most Compatible.'
            : 'This photo could not be opened. Export it again as JPG or PNG and retry.',
        ),
      )
    }
    img.src = url
  })
}

function draw(img: HTMLImageElement, longSide: number) {
  const w0 = img.naturalWidth
  const h0 = img.naturalHeight
  const scale = Math.min(1, longSide / Math.max(w0, h0))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w0 * scale))
  c.height = Math.max(1, Math.round(h0 * scale))
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, c.width, c.height)
  return c
}

function hasTransparency(c: HTMLCanvasElement) {
  const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
  for (let i = 3; i < d.length; i += 4) if (d[i] < 255) return true
  return false
}

const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q))

/** WebP first; if the browser quietly makes something else, fall back to JPG (or PNG when it must stay see-through). */
async function encode(c: HTMLCanvasElement, transparent: boolean): Promise<{ blob: Blob; ext: string }> {
  const webp = await toBlob(c, 'image/webp', QUALITY)
  if (webp && webp.type === 'image/webp') return { blob: webp, ext: 'webp' }
  if (transparent) {
    const png = await toBlob(c, 'image/png')
    if (png) return { blob: png, ext: 'png' }
  }
  const jpg = await toBlob(c, 'image/jpeg', 0.82)
  if (!jpg) throw new Error('Could not compress this photo.')
  return { blob: jpg, ext: 'jpg' }
}

const baseName = (name: string) => name.replace(/\.[^.]+$/, '')
const mb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export async function optimiseImage(file: File, opts: { phoneCopy?: boolean; name?: string } = {}): Promise<OptimisedImage> {
  if (file.type === 'image/gif') return { main: file, width: 0, height: 0, note: 'GIF uploaded as it is (it may be animated).' }
  const img = await decode(file)
  const name = opts.name || baseName(file.name)
  const big = draw(img, MAIN_LONG_SIDE)
  const transparent = /png|webp|avif/.test(file.type) && hasTransparency(big)
  const enc = await encode(big, transparent)

  // Keep the original if it was already small and our copy isn't smaller (and it's a type the server takes).
  const resized = big.width < img.naturalWidth
  const keepOriginal = !resized && !isHeic(file) && enc.blob.size >= file.size
  const main = keepOriginal ? file : new File([enc.blob], `${name}.${enc.ext}`, { type: enc.blob.type })

  let phone: File | undefined
  if (opts.phoneCopy !== false && Math.max(big.width, big.height) > PHONE_LONG_SIDE * 1.15) {
    const small = await encode(draw(img, PHONE_LONG_SIDE), transparent)
    phone = new File([small.blob], `${name}-phone.${small.ext}`, { type: small.blob.type })
  }

  const saved = file.size - main.size
  const note = keepOriginal
    ? `Already optimised (${mb(file.size)}), uploaded as it is.`
    : `Optimised: ${mb(file.size)} → ${mb(main.size)}${saved > 0 ? ` (${Math.round((saved / file.size) * 100)}% smaller)` : ''}, ${big.width}×${big.height}${phone ? `, plus a ${mb(phone.size)} phone copy` : ''}.`
  return { main, phone, width: big.width, height: big.height, note }
}
