import type { Media } from '../content/types'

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
  srcWebm: `${MEDIA_BASE}/media/videos/${name}.webm`,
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

/** Gallery snippet: desktop 720×1280 MP4 (+ WebM where smaller), phone 540×960 MP4, matching posters. No audio. */
const clip = (n: number, alt: string, webm = false): Media => ({
  type: 'video',
  src: `${MEDIA_BASE}/media/gallery/clip-${n}.mp4`,
  ...(webm ? { srcWebm: `${MEDIA_BASE}/media/gallery/clip-${n}.webm` } : {}),
  srcMobile: `${MEDIA_BASE}/media/gallery/clip-${n}-mobile.mp4`,
  poster: `${MEDIA_BASE}/media/gallery/clip-${n}.jpg`,
  posterMobile: `${MEDIA_BASE}/media/gallery/clip-${n}-mobile.jpg`,
  alt,
})

/** "Ready to work with us?" photo: 1600 px wide for desktop, 900 px for phones. */
const ctaPhoto = (n: number, alt: string, focus?: string): Media => ({
  type: 'image',
  src: `${MEDIA_BASE}/media/cta/wwu-${n}.jpg`,
  srcMobile: `${MEDIA_BASE}/media/cta/wwu-${n}-mobile.jpg`,
  alt,
  focus,
})

const logo = (name: string, alt: string): Media => ({ type: 'image', src: `${MEDIA_BASE}/media/clients/${name}.webp`, alt })

/** Gallery clips (placeholders until real snippets are uploaded in /admin). */
export const galleryClips: Media[] = [
  clip(1, 'Footballer resting a foot on the ball before a drill'),
  clip(2, 'Hands smoothing a sticker onto a scooter', true),
  clip(3, 'Football training session on a floodlit pitch'),
  clip(4, 'Coach speaking to camera inside a gym', true),
]

/** Client logos for the home "Our clients" band. */
export const clientLogos = [
  { name: 'Power Shift', logo: logo('power-shift', 'Power Shift logo') },
  { name: 'Fuse', logo: logo('fuse', 'Fuse logo') },
  { name: 'Voila', logo: logo('voila', 'Voila, the art of gifting, logo') },
]

/** "Ready to work with us?" carousel photos, in order. */
export const ctaPhotos: Media[] = [
  ctaPhoto(1, 'Footballer balancing a ball on his head', '50% 30%'),
  ctaPhoto(2, 'Athlete training with a dumbbell in a gym', '50% 35%'),
  ctaPhoto(3, 'Diwali gift box lit by diyas'),
  ctaPhoto(4, 'Footballer with the ball on a sunlit pitch', '50% 45%'),
  ctaPhoto(5, 'Trainer smiling between sets in a gym', '50% 30%'),
  ctaPhoto(6, 'Pendant necklace on a gift card'),
]

export const media = {
  // Background videos (looping, muted)
  heroVideo: {
    ...v('hero', 'Showreel: fitness, motorsport and behind-the-camera moments'),
    // Phones get their own portrait loop (720×1280, 3 s, ~0.8 MB)
    srcMobile: `${MEDIA_BASE}/media/videos/hero-mobile.mp4`,
    posterMobile: `${MEDIA_BASE}/media/posters/hero-mobile.jpg`,
  },
  // Home: shared background behind What we do + Who we move (desktop 1280×720 crop, phone 720×1280)
  playVideo: {
    ...v('play', 'Footballers mid-play on a sunlit pitch', '50% 50%'),
    srcMobile: `${MEDIA_BASE}/media/videos/play-mobile.mp4`,
    posterMobile: `${MEDIA_BASE}/media/posters/play-mobile.jpg`,
  },
  aboutVideo: v('about', 'Athlete silhouetted against a dark gym wall', '50% 30%'),
  servicesVideo: v('services', 'Stylised gym footage'),
  processVideo: v('process', 'Macro coffee foam texture'),
  contactVideo: v('contact', 'Close-up of a red Yezdi motorcycle tank', '60% 50%'),

  // Photos
  fitnessPose: img('fitness-pose', 'Bodybuilder posing in a gym', '50% 30%'),
  fitnessBack: img('fitness-back', 'Athlete from behind, back-lit', '50% 25%'),
  gymFrame: img('gym-frame', 'Stylised gym action frame'),
  motorsport: img('motorsport', 'Red Yezdi motorcycle tank detail', '50% 60%'),
  foam: img('foam', 'Macro coffee foam texture'),
  playStill: { type: 'image', src: `${MEDIA_BASE}/media/posters/play.jpg`, alt: 'Footballers mid-play on a sunlit pitch' },
  tripod: img('tripod', 'Camera on a tripod mid-shoot', '50% 40%'),
} satisfies Record<string, Media>
