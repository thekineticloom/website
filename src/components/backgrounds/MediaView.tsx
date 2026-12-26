import { useEffect, useRef, useState } from 'react'
import type { Media } from '../../content/types'
import { useDocumentVisible, useIsMobile, usePrefersReducedMotion, useSaveData } from '../../lib/hooks'

interface Props {
  media: Media
  className?: string
  /** Load immediately with high priority (hero / above-the-fold). */
  priority?: boolean
  /** Videos only play while on screen; set false to always keep playing. */
  pauseOffscreen?: boolean
  /** Fill parent (absolute inset-0, object-cover). Default true. */
  cover?: boolean
}

/**
 * Renders a photo or a silent looping background video with every mobile pitfall handled:
 * - muted + playsInline + autoPlay (+ the muted *property*, which React doesn't set) so iOS Safari & Android Chrome autoplay
 * - poster shown instantly → never a blank frame; poster also used if the video fails or for reduced-motion / data-saver users
 * - WebM + MP4 sources, optional mobile-specific source
 * - pauses when scrolled offscreen or the tab is hidden (saves battery + CPU)
 */
export function MediaView({ media, className = '', priority = false, pauseOffscreen = true, cover = true }: Props) {
  const isMobile = useIsMobile()
  const reduced = usePrefersReducedMotion()
  const saveData = useSaveData()
  const visible = useDocumentVisible()
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [inView, setInView] = useState(priority)
  const wrapRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const fit = cover ? 'absolute inset-0 h-full w-full object-cover' : 'h-full w-full object-cover'
  const pos = { objectPosition: media.focus || '50% 50%' }

  useEffect(() => {
    const el = wrapRef.current
    if (!el || !('IntersectionObserver' in window)) return setInView(true)
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const isVideo = media.type === 'video' && !!media.src
  const showVideo = isVideo && !failed && !reduced && !saveData
  const videoSrc = isMobile && media.srcMobile ? media.srcMobile : media.src

  useEffect(() => {
    const v = videoRef.current
    if (!v || !showVideo) return
    v.muted = true
    v.defaultMuted = true
    const shouldPlay = visible && (inView || !pauseOffscreen)
    if (shouldPlay) {
      const kick = () => {
        v.muted = true
        const p = v.play()
        if (p) p.catch(() => {/* still blocked: poster stays visible */})
      }
      // Some phone browsers (iPhone Chrome, Low Power Mode) refuse the first autoplay.
      // Try again once the video can play, and again on the visitor's first touch or scroll.
      const events = ['touchstart', 'pointerdown', 'scroll', 'keydown'] as const
      const onGesture = () => { if (v.paused) kick() }
      kick()
      v.addEventListener('canplay', onGesture)
      events.forEach((e) => window.addEventListener(e, onGesture, { passive: true }))
      return () => {
        v.removeEventListener('canplay', onGesture)
        events.forEach((e) => window.removeEventListener(e, onGesture))
      }
    } else {
      v.pause()
    }
  }, [showVideo, inView, visible, pauseOffscreen, videoSrc])

  const poster = isMobile && media.srcMobile && media.posterMobile ? media.posterMobile : media.poster
  // Photos: phones get the lighter copy the editor makes automatically (srcMobile), when there is one.
  const posterSrc = poster || (media.type === 'image' ? (isMobile && media.srcMobile ? media.srcMobile : media.src) : '')

  return (
    <div ref={wrapRef} className={`${cover ? 'absolute inset-0' : 'relative'} overflow-hidden ${className}`} aria-hidden={media.alt ? undefined : true}>
      {/* Poster / photo layer — always rendered underneath, so there's never an empty frame */}
      {posterSrc && (
        <img
          src={posterSrc}
          alt={showVideo ? '' : media.alt || ''}
          className={`${fit} transition-opacity duration-700 ${showVideo && playing ? 'opacity-0' : 'opacity-100'}`}
          style={pos}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          // @ts-expect-error fetchpriority is valid HTML, React 19 accepts it lowercase
          fetchpriority={priority ? 'high' : 'auto'}
          draggable={false}
        />
      )}
      {showVideo && (inView || priority) && (
        <video
          key={videoSrc}
          ref={videoRef}
          className={`${fit} transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
          style={pos}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload noplaybackrate noremoteplayback"
          preload={priority ? 'auto' : 'metadata'}
          poster={poster}
          onPlaying={() => setPlaying(true)}
          onError={() => setFailed(true)}
          aria-label={media.alt}
        >
          {media.srcWebm && !(isMobile && media.srcMobile) && <source src={media.srcWebm} type="video/webm" />}
          <source src={videoSrc} type="video/mp4" onError={() => setFailed(true)} />
        </video>
      )}
      {/* Clear layer over the media: right-click / long-press lands here, not on the file (see lib/mediaGuard.ts) */}
      <div className="media-shield" aria-hidden="true" />
    </div>
  )
}
