import { useEffect, useRef, useState } from 'react'
import { safeHref } from '../../lib/links'

interface Props {
  title: string
  film: string
  poster?: string
  onClose: () => void
}

/**
 * Full film with sound and normal controls. A native modal dialog: Escape closes it, focus stays inside,
 * and goes back to the tile afterwards. The video only loads once this is open, and stops when it closes.
 */
export function FilmPlayer({ title, film, poster, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement as HTMLElement | null
    dialog?.showModal()
    return () => {
      dialog?.querySelector('video')?.pause()
      dialog?.close()
      opener?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="film-dialog m-auto max-h-none max-w-none bg-transparent p-0 text-white"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="flex w-fit max-w-[94vw] flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0 truncate text-base font-semibold">{title}</p>
          <button type="button" className="pill shrink-0" onClick={onClose}>
            Close
          </button>
        </div>
        {failed ? (
          <p role="alert" className="max-w-sm py-16 text-center">
            This film could not be played. Please try again later.
          </p>
        ) : (
          <video
            className="max-h-[calc(100dvh-7rem)] max-w-full rounded-xl bg-black object-contain"
            src={safeHref(film)}
            poster={poster}
            controls
            autoPlay
            playsInline
            controlsList="nodownload"
            onError={() => setFailed(true)}
          />
        )}
      </div>
    </dialog>
  )
}
