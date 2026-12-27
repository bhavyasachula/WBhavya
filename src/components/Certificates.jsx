import { useState } from 'react'
import { content } from '../data/content'
const { title, seal, items } = content.certificates

// Hover or tap: colour floods out from the rotating seal
export default function Certificates() {
  const [on, setOn] = useState(null)
  return (
    <section id="certs"><h2>{title}</h2>
      <div className="passes">{items.map((c, i) => (
        <button type="button" key={c.name} className={'pass' + (on === i ? ' lit' : '')} style={{ '--c': c.color }} onClick={() => setOn(on === i ? null : i)}
          onPointerEnter={e => e.pointerType === 'mouse' && setOn(i)} onPointerLeave={e => e.pointerType === 'mouse' && setOn(null)}>
          <span className="body"><span className="by">{c.by}</span><span className="title">{c.name}</span></span>
          <span className="stub">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs><path id={'ring' + i} d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" /></defs>
              <text><textPath href={'#ring' + i} textLength="278">{seal}</textPath></text>
              <path className="tick" d="M42 61l13 13 25-27" pathLength="1" />
            </svg>
            <span className="year">{c.year}</span>
          </span>
        </button>))}
      </div>
    </section>
  )
}
