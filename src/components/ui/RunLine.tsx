/** The silver "running light" that travels round a button or menu row edge (CSS in styles/running-light.css). */
export function RunLine() {
  return (
    <svg className="run-line" aria-hidden="true">
      <rect className="tail" x="0" y="0" width="100%" height="100%" pathLength={100} />
      <rect className="head" x="0" y="0" width="100%" height="100%" pathLength={100} />
    </svg>
  )
}
