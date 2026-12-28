import { ctaPhotos, galleryClips, media } from '../data/media'
import { OLD_WORDING } from './oldWording'
import type { GalleryPiece, Link, Media, SiteContent, Testimonial } from './types'

/** Deep-merge published content over defaults so new fields added in code never come out blank. Arrays are replaced wholesale. */
export function mergeContent<T>(defaults: T, override: unknown): T {
  if (override === undefined || override === null) return defaults
  if (Array.isArray(defaults)) return (Array.isArray(override) ? override : defaults) as T
  if (isObj(defaults) && isObj(override)) {
    const out: Record<string, unknown> = { ...defaults }
    for (const key of Object.keys(override)) {
      out[key] = key in defaults ? mergeContent((defaults as Record<string, unknown>)[key], override[key]) : override[key]
    }
    return out as T
  }
  return (typeof override === typeof defaults ? override : defaults) as T
}

export const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Old default wording that was published before we changed it: swap in the new default. */
const RETIRED: Array<[string[], string[]]> = [
  [['cta', 'body'], [
    'Tell us what you are building. We will come back within 48 hours with ideas, a plan and an honest quote.',
    'Tell us what you are building. We usually reply within 48 hours with ideas, a plan and an honest quote.',
  ]],
  [['site', 'description'], [
    'The Kinetic Loom is a Bengaluru video production studio making films, reels, photos and carousels for fitness, sports and automotive brands, with posting and marketing support.',
    'The Kinetic Loom is a video production agency crafting cinematic videography, photography and scroll-stopping carousels for fitness brands, small businesses and motorsport.',
    'The Kinetic Loom is a Bengaluru video production agency crafting cinematic videography, photography and scroll-stopping carousels for brands of every size, from first launch to established names.',
  ]],
  [['site', 'phone'], ['+91 12345 67890']],
  [['contact', 'body'], ['Share a few details and we will reply within two working days. Prefer email? Tap the address to write to us or copy it.']],
  [['contact', 'submitLabel'], ['Submit']],
  [['footer', 'heading'], ['Lets Work Together']],
  [['hero', 'subtitle'], ['Films and reels for fitness, sports and automotive brands.', 'Intentional film for brands and beings', 'Intentional film for brands and beings.', 'We weave motion, light and story into content that moves people — and moves your numbers.']],
  [['work', 'intro'], [
    'We have grown alongside small brands from their very first post, and helped established names sharpen the voice they are known for. Whatever the size, the job is the same: learn how you speak, then turn it into films, photos and carousels that feel unmistakably yours and keep people watching.',
  ]],
  [['services', 'intro'], ['Three crafts, one loom.', 'Three crafts, one loom. Pick one or weave them together into a full content system.']],
  [['gallery', 'moreHeading'], ['Want to see more?']],
  [['gallery', 'moreBody'], ['Our latest work goes up on Instagram first. Follow along, or tell us about your project and we will plan something together.']],
]
export function upgradeContent<T>(content: T, defaults: T): T {
  for (const [path, oldTexts] of RETIRED) {
    let node = content as unknown as Record<string, unknown>
    let def = defaults as unknown as Record<string, unknown>
    for (const k of path.slice(0, -1)) {
      node = node?.[k] as Record<string, unknown>
      def = def?.[k] as Record<string, unknown>
    }
    const last = path[path.length - 1]
    if (node && def && typeof node[last] === 'string' && oldTexts.includes((node[last] as string).trim())) node[last] = def[last]
  }
  // Old default home background (a photo) that was published before the shared video: swap in the new default.
  const c = content as unknown as { home?: { background?: { src?: string } } }
  const d = defaults as unknown as { home?: { background?: unknown } }
  if (c.home?.background?.src === '/media/images/fitness-back.jpg' && d.home?.background) (c.home as Record<string, unknown>).background = d.home.background
  upgradeToGallery(content as unknown as Record<string, unknown>, defaults as unknown as Record<string, unknown>)
  // Dec 2026: Our Process uses the home hero video. Swap out the old coffee-foam loop if it was published.
  const cp = content as unknown as { process?: { background?: { src?: string } }; hero?: { background?: unknown } }
  if (cp.process?.background?.src === '/media/videos/process.mp4') cp.process.background = { ...((cp.hero?.background ?? (defaults as unknown as { hero: { background: object } }).hero.background) as object) } as { src?: string }
  return upgradeForNiche(content as unknown as SiteContent, defaults as unknown as SiteContent) as unknown as T
}

/** Built-in files that no longer ship with the site. Anything published that still points at them gets the replacement. */
const RETIRED_FILES: Array<[RegExp, Media]> = [
  [/^\/media\/(videos|posters)\/hero(-mobile)?\.\w+$/, media.processVideo],
  [/^\/media\/(videos|posters)\/(play|about)(-mobile)?\.\w+$/, media.pitchVideo],
  [/^\/media\/(videos|posters)\/services\.\w+$/, media.servicesVideo],
  [/^\/media\/images\/gym-frame\.jpg$/, media.ballClip],
  [/^\/media\/images\/fitness-(pose|back)\.jpg$/, media.motorsport],
  [/^\/media\/images\/tripod\.jpg$/, media.trainerPhoto],
  [/^\/media\/gallery\/clip-1(-mobile)?\.\w+$/, galleryClips[0].preview],
  [/^\/media\/gallery\/clip-3(-mobile)?\.\w+$/, galleryClips[1].preview],
  [/^\/media\/gallery\/clip-4(-mobile)?\.\w+$/, galleryClips[3].preview],
  [/^\/media\/gallery\/pitch-feet(-mobile)?\.\w+$/, ctaPhotos[0]],
  [/^\/media\/cta\/wwu-\d(-mobile)?\.jpg$/, ctaPhotos[0]],
]
const sitePath = (u: unknown) => (typeof u === 'string' ? u.trim().replace(/^https?:\/\/(www\.)?thekineticloom\.com(?=\/)/i, '') : '')
const retiredFile = (u: unknown) => RETIRED_FILES.find(([re]) => re.test(sitePath(u)))?.[1]

/** Copy of a value with every retired built-in file replaced. */
function replaceFiles(v: unknown): unknown {
  // The phone opening video was re-cut under a new name
  if (typeof v === 'string') return v.replace(/^(\/media\/(?:videos|posters)\/)opening-mobile(?=\.\w+$)/, '$1phone-opening')
  if (Array.isArray(v)) return v.map(replaceFiles)
  if (!isObj(v)) return v
  if (typeof v.src === 'string' && typeof v.type === 'string') {
    const swap = retiredFile(v.src)
    if (swap) return { ...swap }
    // The main file is fine: drop only an old phone copy, WebM or poster left beside it
    return Object.fromEntries(Object.entries(v).filter(([k, x]) => !(['srcMobile', 'srcWebm', 'poster', 'posterMobile'].includes(k) && retiredFile(x))).map(([k, x]) => [k, replaceFiles(x)]))
  }
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, replaceFiles(x)]))
}

const OPEN_BULLETS: Record<string, string> = {
  'Event & race-day coverage': 'Event coverage',
  'Athlete & portrait sessions': 'People & portrait sessions',
  'Machines in detail': 'Spaces & interiors',
}

/** The value at a dotted path; items of a list are found by their id. */
const step = (node: unknown, key: string): unknown => (Array.isArray(node) ? node.find((x) => isObj(x) && x.id === key) : isObj(node) ? node[key] : undefined)

function upgradeWording(content: SiteContent, d: SiteContent) {
  for (const [path, old] of OLD_WORDING) {
    const keys = path.split('.')
    const last = keys.pop() as string
    const node = keys.reduce(step, content as unknown)
    const next = step(keys.reduce(step, d as unknown), last)
    if (isObj(node) && next !== undefined && JSON.stringify(node[last]) === JSON.stringify(old)) node[last] = Array.isArray(next) ? [...next] : next
  }
}

const sameLink = (l: Link | undefined, label: string, href: string) => l?.label?.trim().toLowerCase() === label.toLowerCase() && l.href?.trim() === href
const OLD_STATS = [/^3\|Crafts under one roof$/i, /^48h\|/i]
const ONLY_4K = /^4K\|Cinema-grade capture$/i

/**
 * Late Dec 2026: new opening video, headline, buttons, services and gallery pieces.
 * Swaps old published defaults for the new ones; anything edited by hand in /admin stays.
 * Works on copies, so the built-in defaults are never changed.
 */
function upgradeForNiche(content: SiteContent, d: SiteContent): SiteContent {
  const raw = { ...(content as unknown as Record<string, unknown>) }
  delete raw.clients // the logo band is gone

  // Retired photos in the band's carousel are dropped rather than repeated
  const cta = raw.cta as SiteContent['cta']
  const photos = (cta.photos || []).filter((p) => !retiredFile(p?.src))
  if (cta.photos && photos.length !== cta.photos.length) raw.cta = { ...cta, photos: photos.length ? photos : d.cta.photos }

  const c = replaceFiles(raw) as SiteContent
  if (retiredFile(c.site.ogImage)) c.site.ogImage = d.site.ogImage

  if (sameLink(c.hero.primaryCta, 'Contact Us', '/contact')) c.hero.primaryCta = { ...d.hero.primaryCta }
  if (sameLink(c.hero.secondaryCta, 'Our Work', '/gallery')) c.hero.secondaryCta = { ...d.hero.secondaryCta }
  // Dec 2026: every main button asks for the first shoot
  if (sameLink(c.hero.primaryCta, 'See our work', '/gallery') && sameLink(c.hero.secondaryCta, 'WhatsApp us', 'whatsapp')) {
    c.hero.primaryCta = { ...d.hero.primaryCta }
    c.hero.secondaryCta = { ...d.hero.secondaryCta }
  }
  if (sameLink(c.cta.primary, 'Fill our form', '/contact#form')) c.cta.primary = { ...d.cta.primary }
  if (sameLink(c.gallery.moreSecondary, 'Fill our form', '/contact#form')) c.gallery.moreSecondary = { ...d.gallery.moreSecondary }
  if (sameLink(c.gallery.morePrimary, 'See more on Instagram', c.site.instagramUrl)) c.gallery.morePrimary = { ...d.gallery.morePrimary }

  // The studio works with every kind of brand: swap the old built-in points that named only a few
  for (const s of c.services.slides) s.bullets = s.bullets.map((b) => OPEN_BULLETS[b.trim()] ?? b)

  // Services used to change every 6 seconds, which was too quick to read
  if (c.services.slideSeconds === 6) c.services.slideSeconds = d.services.slideSeconds

  // New opening film: only where the previous built-in one is still in place
  if (sitePath(c.hero.background?.src) === media.processVideo.src) c.hero.background = { ...d.hero.background }

  // About figures: drop the outdated ones, and the row itself if only one is left
  const stats = (c.about.stats || []).filter((s) => !OLD_STATS.some((re) => re.test(`${s?.value?.trim()}|${s?.label?.trim()}`)))
  c.about.stats = stats.length === 1 && ONLY_4K.test(`${stats[0].value.trim()}|${stats[0].label.trim()}`) ? [] : stats

  // Services: add the two new ones to the original three, and move the content calendar to its new home
  if (c.services.slides.map((s) => s.id).join() === 'videography,photography,carousels') {
    c.services.slides = [
      ...c.services.slides.map((s) => (s.id === 'carousels' ? { ...s, bullets: s.bullets.filter((b) => b.trim() !== 'Monthly content calendars') } : s)),
      ...d.services.slides.slice(3),
    ]
  }

  // Gallery: clips used to be plain videos; they are now pieces with a title, category and film
  c.gallery.clips = ((c.gallery.clips || []) as unknown[]).filter(isObj).map((p) => {
    if (isObj(p.preview)) return { title: '', category: '', kind: '', summary: '', film: '', ...p } as unknown as GalleryPiece
    const builtIn = d.gallery.clips.find((b) => b.preview.src === p.src)
    return builtIn ?? ({ title: '', category: '', kind: '', summary: '', film: '', preview: p } as unknown as GalleryPiece)
  })

  // Reviews: the invented samples go, and real ones are signed with a role only
  c.testimonials.items = (c.testimonials.items as Array<Testimonial & { name?: string }>)
    .filter((t) => t?.name?.trim().toLowerCase() !== 'client name')
    .map(({ name: _name, ...t }) => t)

  // Plans: only where the packages part was published empty with its old built-in intro
  if (!c.packages.items.length && c.packages.intro === 'Pick a starting point. We will shape it around your brand.') c.packages = structuredClone(d.packages)

  upgradeWording(c, d)
  return c
}

/** Placeholder photos the "Ready to work with us?" band used before the WWU photos. */
const OLD_CTA_PHOTOS = new Set(['/media/images/tripod.jpg', '/media/images/fitness-pose.jpg', '/media/images/gym-frame.jpg', '/media/images/motorsport.jpg', '/media/images/fitness-back.jpg', '/media/posters/play.jpg'])

/**
 * Dec 2026: Industries pages were replaced by the Gallery.
 * Drops the old industries section from published content, points old /industries links at /gallery,
 * swaps the old "3 Core industries" stat and the old placeholder band photos for the new defaults.
 */
function upgradeToGallery(c: Record<string, unknown>, d: Record<string, unknown>) {
  delete c.industries
  const fixLinks = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(fixLinks)
    if (!isObj(node)) return
    for (const [k, v] of Object.entries(node)) {
      if (k === 'href' && typeof v === 'string' && /^\/industries(\/|$)/.test(v.trim())) node[k] = '/gallery'
      else fixLinks(v)
    }
  }
  fixLinks(c)
  const about = c.about as { stats?: Array<{ value: string; label: string }> } | undefined
  const defStats = (d.about as { stats?: Array<{ value: string; label: string }> } | undefined)?.stats
  about?.stats?.forEach((st, i) => {
    if (st?.label?.trim() === 'Core industries' && defStats?.[i]) about.stats![i] = { ...defStats[i] }
  })
  const cta = c.cta as { photos?: Array<{ src?: string }> } | undefined
  const defPhotos = (d.cta as { photos?: unknown[] } | undefined)?.photos
  if (cta?.photos?.length && defPhotos && cta.photos.every((p) => OLD_CTA_PHOTOS.has(p?.src ?? ''))) cta.photos = defPhotos.map((p) => ({ ...(p as object) }))
}
