import { siteConfig } from '../config/site.config'
import type { Media } from '../content/types'
import { clientLogos, ctaPhotos, galleryClips, media } from '../data/media'
import { collectSiteMedia } from './siteMedia'

/** Every photo and video that ships with the site (in public/media), so the Library can always offer them. */
export const BUILT_IN_MEDIA: Media[] = [
  ...collectSiteMedia(siteConfig).map((e) => e.media),
  ...Object.values(media),
  ...galleryClips,
  ...ctaPhotos,
  ...clientLogos.map((l) => l.logo),
]
