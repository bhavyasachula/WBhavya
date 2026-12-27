import { useEffect, useRef } from 'react'
import { gsap, still } from '../lib'
import { content } from '../data/content'
const { title, gradeLabel, steps } = content.about
export default function About() {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    // the rail runs from the first dot to the last, nothing beyond
    const size = () => {
      const li = el.querySelectorAll('li'), mid = n => n.offsetTop + n.offsetHeight / 2
      el.querySelectorAll('.track,.fill').forEach(x => { x.style.top = mid(li[0]) + 'px'; x.style.height = mid(li[li.length - 1]) - mid(li[0]) + 'px' })
    }
    size(); document.fonts.ready.then(size); addEventListener('resize', size)
    const ctx = gsap.context(() => {
      if (!still) gsap.fromTo('.fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.track', start: 'top 75%', end: 'bottom 70%', scrub: true } })
    }, ref)
    return () => { ctx.revert(); removeEventListener('resize', size) }
  }, [])
  return (
    <section id="about" ref={ref}><h2>{title}</h2>
      <ol className="rail"><i className="track" /><i className="fill" />
        {steps.map(s => <li key={s.title}><div><h3>{s.title}</h3><p>{s.lines.map(l => <span key={l} className="block">{l}</span>)}</p></div>
          {s.grade && <strong>{s.grade}<small>{gradeLabel}</small></strong>}</li>)}
      </ol>
    </section>
  )
}
