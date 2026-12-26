/**
 * Media guard: makes it harder for visitors to save the site's photos and videos.
 * Nothing in a browser can fully stop copying (screenshots, screen recording, dev tools),
 * so this only removes the easy ways: right-click "Save image/video as", long-press "Save to Photos",
 * and dragging a picture to the desktop. Text stays selectable and copyable.
 * Google still sees every <img> with its alt text and the image sitemap: nothing here hides media from crawlers.
 * The /admin editor is left alone so uploads, drag-and-drop and previews work as before.
 */
const GUARDED = 'img, video, picture, .media-shield'

function isGuarded(target: EventTarget | null): boolean {
  if (window.location.pathname.startsWith('/admin')) return false
  return target instanceof Element && !!target.closest(GUARDED)
}

export function installMediaGuard() {
  document.addEventListener('contextmenu', (e) => {
    if (isGuarded(e.target)) e.preventDefault()
  })
  document.addEventListener('dragstart', (e) => {
    if (isGuarded(e.target)) e.preventDefault()
  })
}
