import type { Media } from '../../content/types'
import { MediaView } from './MediaView'
import type { Scrim } from './scrims'

/** Fixed full-viewport media behind a whole page; content scrolls over it. */
export function PageBackdrop({ media, scrim = 'page' }: { media: Media; scrim?: Scrim }) {
  return (
    <div className="fixed inset-0 -z-30" aria-hidden="true">
      <MediaView media={media} priority pauseOffscreen={false} />
      {scrim !== 'none' && <div className={`scrim-${scrim} absolute inset-0`} />}
    </div>
  )
}
