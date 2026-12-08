import { Link } from 'react-router'
import { useContent } from '../content/ContentProvider'
import { MediaSection } from '../components/backgrounds/MediaSection'
import { DisplayTitle } from '../components/ui/DisplayTitle'
import { useSeo } from '../lib/seo'

export default function NotFound() {
  const { hero } = useContent()
  useSeo()
  return (
    <MediaSection media={hero.background} scrim="hero" full label="Page not found" className="flex items-center">
      <div className="container-x pt-safe-header pb-16">
        <p className="label-wide">404</p>
        <DisplayTitle className="mt-4">Lost the thread.</DisplayTitle>
        <p className="mt-6 max-w-lg text-lg">That page doesn&apos;t exist (or moved). Let&apos;s get you back on the loom.</p>
        <Link to="/" className="pill mt-8">
          Back home
        </Link>
      </div>
    </MediaSection>
  )
}
