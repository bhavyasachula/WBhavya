import { useEffect, useRef, useState } from 'react'
import { gsap, still, lite } from '../lib'
import { content } from '../data/content'
const { title, layers } = content.skills

const Logo = ({ icon, name }) => {
  if (icon?.img) return <img src={icon.img} alt="" />
  if (icon) return <svg viewBox={icon.box || '0 0 24 24'} aria-hidden="true"><path d={icon.path} /></svg>
  return <em aria-hidden="true">{name.slice(0, 2)}</em>
}

// The stack as an exploded isometric model: scroll pulls the layers apart, tap one to inspect it
export default function Skills() {
  const ref = useRef(), [on, setOn] = useState(0), [touched, setTouched] = useState(false)
  const pick = i => { setOn(i); setTouched(true) }
  // walks through the layers by itself until you pick one
  useEffect(() => {
    if (touched || still) return
    const t = setInterval(() => setOn(o => (o + 1) % layers.length), 2600)
    return () => clearInterval(t)
  }, [touched])
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!lite) gsap.fromTo('.iso', { '--gap': still || lite ? '74px' : '14px' }, { '--gap': '74px', ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top 90%', end: 'top 45%', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])
  const layer = layers[on]
  return (
    <section id="skills" ref={ref}><h2>{title}</h2>
      <div className="stack">
        <div className="scene"><div className="iso">
          {layers.map((l, i) => (
            <div key={l.name} role="button" tabIndex={0} aria-label={l.name} onKeyDown={e => e.key === 'Enter' && pick(i)} className={'slab' + (i === on ? ' on' : i < on ? ' above' : '')} style={{ '--i': layers.length - 1 - i, '--c': l.color, '--t': l.ink }} onClick={() => pick(i)} onPointerEnter={() => pick(i)}>
              {l.tools.filter(t => t[1]).slice(0, 4).map(([n, icon]) => <Logo key={n} icon={icon} name={n} />)}
            </div>))}
          <div className="pulse" />
        </div></div>
        <div>
          <ul className="tools" key={on} style={{ '--c': layer.color, '--t': layer.ink }}>{layer.tools.map(([n, icon], i) =>
            <li key={n} style={{ animationDelay: i * 40 + 'ms' }}><Logo icon={icon} name={n} />{n}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}
