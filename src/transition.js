import { flushSync } from 'react-dom'
import { ScrollTrigger, still } from './lib'

// Uses the browser's View Transitions: the old page sinks back while the new one slides over it as a sheet
export function travel(id, label, covered) {
  const jump = () => {
    flushSync(() => covered?.()) // close the menu before the new view is captured
    document.documentElement.classList.remove('locked')
    const el = id && document.getElementById(id)
    window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.scrollY : 0, behavior: 'instant' })
    ScrollTrigger.update()
  }
  if (still || !document.startViewTransition) return jump()
  document.startViewTransition(jump)
}
