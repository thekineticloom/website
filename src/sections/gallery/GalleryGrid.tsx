import { useState } from 'react'
import { useContent } from '../../content/ContentProvider'
import { MediaView } from '../../components/backgrounds/MediaView'
import { Reveal } from '../../components/motion/Reveal'
import { FilmPlayer } from '../../components/ui/FilmPlayer'
import type { GalleryPiece } from '../../content/types'

/** What sits on a tile: preview, labels, title and category. */
function Tile({ piece }: { piece: GalleryPiece }) {
  const details = [piece.category, piece.kind === 'Client work' ? piece.kind : ''].filter(Boolean).join(' · ')
  return (
    <>
      <MediaView media={piece.preview} />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" aria-hidden="true" />
      {piece.kind === 'Concept work' && <span className="absolute top-3 left-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">Concept work</span>}
      {piece.film && (
        <span className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor">
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
        </span>
      )}
      <span className="absolute inset-x-3 bottom-3 block text-left text-white md:inset-x-4 md:bottom-4">
        {piece.title && <span className="block text-sm leading-tight font-semibold md:text-lg">{piece.title}</span>}
        {details && <span className="mt-1 block text-xs text-white/85 md:text-sm">{details}</span>}
        {piece.summary && <span className="mt-1 hidden text-sm text-white/85 md:block">{piece.summary}</span>}
      </span>
    </>
  )
}

/**
 * Gallery page: every piece as a portrait tile. 2 across on phones, 3 on tablets, 4 on desktop.
 * A piece with a full film is a button that opens the player; the others are previews and don't look clickable.
 */
export function GalleryGrid() {
  const { gallery } = useContent()
  const [filter, setFilter] = useState('')
  const [open, setOpen] = useState<GalleryPiece | null>(null)
  const pieces = gallery.clips.filter((p) => p.preview?.src)

  // Filters appear only once at least two categories have two pieces each
  const categories = [...new Set(pieces.map((p) => p.category).filter(Boolean))]
  const showFilters = categories.filter((c) => pieces.filter((p) => p.category === c).length >= 2).length >= 2
  const shown = showFilters && filter ? pieces.filter((p) => p.category === filter) : pieces
  const frame = 'relative block aspect-[9/16] w-full overflow-hidden rounded-xl bg-white/[0.03] md:rounded-2xl'

  return (
    <>
      {showFilters && (
        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {['', ...categories].map((c) => (
            <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={`pill ${filter === c ? 'pill-solid' : ''}`}>
              {c || 'All'}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3 md:mt-16 md:gap-4 lg:grid-cols-4" aria-label="Gallery">
        {shown.map((p, i) => (
          <li key={`${p.preview.src}-${i}`}>
            <Reveal delay={(i % 4) * 0.06}>
              {p.film ? (
                <button type="button" className={`${frame} cursor-pointer`} onClick={() => setOpen(p)} aria-label={`Play ${[p.title || 'film', p.category, p.kind].filter(Boolean).join(', ')}`}>
                  <Tile piece={p} />
                </button>
              ) : (
                <div className={frame}>
                  <Tile piece={p} />
                </div>
              )}
            </Reveal>
          </li>
        ))}
      </ul>
      {open && (
        <FilmPlayer
          title={[open.title || 'Film', open.kind === 'Concept work' ? 'Concept work' : ''].filter(Boolean).join(' · ')}
          film={open.film}
          poster={open.preview.type === 'image' ? open.preview.src : open.preview.poster}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
