import type { GalleryPiece, Media } from '../content/types'

/**
 * DEFAULT MEDIA — every photo and video the site uses out of the box.
 *
 * Easiest way to swap media: use the /admin editor (upload → publish, live instantly).
 * Code way: change the URLs below and redeploy.
 *
 * MEDIA_BASE: leave '' to serve the placeholder files bundled in /public/media.
 * Point it at your R2 custom domain (e.g. 'https://media.yourdomain.com') once you upload
 * the same file names there, so heavy videos never count against your Pages bundle.
 */
export const MEDIA_BASE = ''

const v = (name: string, alt: string, focus?: string): Media => ({
  type: 'video',
  src: `${MEDIA_BASE}/media/videos/${name}.mp4`,
  poster: `${MEDIA_BASE}/media/posters/${name}.jpg`,
  alt,
  focus,
})

const img = (name: string, alt: string, focus?: string): Media => ({
  type: 'image',
  src: `${MEDIA_BASE}/media/images/${name}.jpg`,
  alt,
  focus,
})

/** Gallery loop: desktop 720×1280 MP4 (+ WebM where smaller), phone 540×960 MP4, matching posters. No audio. */
const loop = (name: string, alt: string, webm = false): Media => ({
  type: 'video',
  src: `${MEDIA_BASE}/media/gallery/${name}.mp4`,
  ...(webm ? { srcWebm: `${MEDIA_BASE}/media/gallery/${name}.webm` } : {}),
  srcMobile: `${MEDIA_BASE}/media/gallery/${name}-mobile.mp4`,
  poster: `${MEDIA_BASE}/media/gallery/${name}.jpg`,
  posterMobile: `${MEDIA_BASE}/media/gallery/${name}-mobile.jpg`,
  alt,
})

const piece = (title: string, category: GalleryPiece['category'], preview: Media): GalleryPiece => ({ title, category, kind: '', summary: '', film: '', preview })

const ballClip = loop('ball-drill', 'Footballer resting a foot on the ball before a drill')
const scooterClip = loop('clip-2', 'Hands smoothing a sticker onto a scooter', true)

/** Gallery previews. Full films are added in /admin (Gallery → Pieces). */
export const galleryClips: GalleryPiece[] = [
  piece('Ball control', 'Sports', ballClip),
  piece('Classic motorcycle', 'Automotive', {
    type: 'video',
    src: `${MEDIA_BASE}/media/videos/moto-tall.mp4`,
    poster: `${MEDIA_BASE}/media/posters/moto-tall.jpg`,
    alt: 'Close-up of a red motorcycle tank and filler cap',
  }),
  piece('Scooter detail', 'Automotive', scooterClip),
  piece('On the gym floor', 'Fitness', {
    type: 'image',
    src: `${MEDIA_BASE}/media/gallery/trainer.jpg`,
    srcMobile: `${MEDIA_BASE}/media/gallery/trainer-mobile.jpg`,
    alt: 'Trainer smiling between sets in a gym',
  }),
]

/** "Ready to work with us?" carousel photos, in order. */
export const ctaPhotos: Media[] = [
  {
    type: 'image',
    src: `${MEDIA_BASE}/media/cta/pitch-feet.jpg`,
    srcMobile: `${MEDIA_BASE}/media/cta/pitch-feet-mobile.jpg`,
    alt: 'Footballer lifting the ball with one foot on a sunlit pitch',
    focus: '50% 40%',
  },
  {
    type: 'image',
    src: `${MEDIA_BASE}/media/cta/trainer.jpg`,
    srcMobile: `${MEDIA_BASE}/media/cta/trainer-mobile.jpg`,
    alt: 'Trainer smiling between sets in a gym',
    focus: '50% 30%',
  },
  img('tripod', 'Camera on a tripod mid-shoot', '50% 40%'),
]

export const media = {
  // Home opening video (also the 404 page). Swap it in /admin → Home hero → Background.
  heroVideo: {
    ...v('pitch-opening', 'Footballers warming up on a pitch, balls rolling past the camera', '70% 50%'),
    srcMobile: `${MEDIA_BASE}/media/videos/phone-opening.mp4`,
    posterMobile: `${MEDIA_BASE}/media/posters/phone-opening.jpg`,
  },
  // Our Process background
  processVideo: {
    ...v('moto-wide', 'Close-up of a red motorcycle tank', '50% 60%'),
    // Phones get their own portrait loop: trainer, motorcycle, footballer (720×1280, 7 s, ~0.8 MB)
    srcMobile: `${MEDIA_BASE}/media/videos/phone-opening.mp4`,
    posterMobile: `${MEDIA_BASE}/media/posters/phone-opening.jpg`,
  },
  // Home lower half, Gallery and About background
  pitchVideo: {
    ...v('pitch-header', 'Footballer balancing a ball on his head', '30% 40%'),
    srcMobile: `${MEDIA_BASE}/media/videos/pitch-header-mobile.mp4`,
    posterMobile: `${MEDIA_BASE}/media/posters/pitch-header-mobile.jpg`,
  },
  servicesVideo: {
    ...v('moto-wide', 'Close-up of a red motorcycle tank', '70% 40%'),
    srcMobile: `${MEDIA_BASE}/media/videos/moto-tall.mp4`,
    posterMobile: `${MEDIA_BASE}/media/posters/moto-tall.jpg`,
  },
  contactVideo: { ...v('contact', 'Close-up of a red Yezdi motorcycle tank', '60% 50%'), srcWebm: `${MEDIA_BASE}/media/videos/contact.webm` },
  ballClip,
  scooterClip,

  // Photos
  flowerCandle: { ...img('flower-candle', 'Candle with purple and white wax flowers, seen from above', '50% 60%'), srcMobile: `${MEDIA_BASE}/media/images/flower-candle-mobile.jpg` },
  phoneInHand: { ...img('phone-in-hand', 'Two hands holding a phone over green turf', '50% 50%'), srcMobile: `${MEDIA_BASE}/media/images/phone-in-hand-mobile.jpg` },
  motorsport: img('motorsport', 'Red Yezdi motorcycle tank detail', '50% 60%'),
  foam: img('foam', 'Macro coffee foam texture'),
  tripod: img('tripod', 'Camera on a tripod mid-shoot', '50% 40%'),
  pitchHeader: img('pitch-header', 'Footballer balancing a ball on his head', '40% 60%'),
} satisfies Record<string, Media>
