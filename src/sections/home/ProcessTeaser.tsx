import { Link } from 'react-router'
import { useContent } from '../../content/ContentProvider'

/** Home: dotted line from the design, one dot per process stage, linking to /process. */
export function ProcessTeaser() {
  const { process } = useContent()
  return (
    <div className="container-x mt-20">
      <Link to="/process" className="group block" aria-label="See our process">
        <div className="flex items-center gap-2 md:gap-4">
          {process.steps.map((s, i) => (
            <div key={s.id} className="flex flex-1 items-center gap-2 md:gap-4">
              <span className="h-px flex-1 bg-current opacity-70" />
              <span
                className="h-2 w-2 rounded-full bg-current transition-transform duration-500 group-hover:scale-150"
                style={{ transitionDelay: `${i * 60}ms` }}
              />
            </div>
          ))}
        </div>
      </Link>
    </div>
  )
}
