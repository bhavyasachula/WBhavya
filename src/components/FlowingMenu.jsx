import { travel } from '../transition'
import { useEffect, useRef } from 'react'
import { gsap } from '../lib'
// Recreation of the React Bits "Flowing Menu": a marquee strip flows in from the nearest edge
import { content } from '../data/content'
const tint = content.nav.menuColors

function Row({ text, id, color, onPick }) {
  const strip = useRef(), inner = useRef()
  useEffect(() => { gsap.set(strip.current, { yPercent: 101, visibility: 'visible' }) }, [])
  const edge = e => { const r = e.currentTarget.getBoundingClientRect(); return e.clientY - r.top < r.height / 2 ? -101 : 101 }
  const show = e => { const y = edge(e); gsap.fromTo([strip.current, inner.current], { yPercent: i => (i ? -y : y) }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }) }
  const hide = e => { const y = edge(e); gsap.to([strip.current, inner.current], { yPercent: i => (i ? -y : y), duration: 0.5, ease: 'expo.out' }) }
  const go = e => {
    e.preventDefault()
    gsap.to([strip.current, inner.current], { yPercent: 0, duration: 0.3 })
    travel(id, text, onPick)
  }
  return (
    <a className="frow" href={'#' + id} onPointerEnter={show} onPointerLeave={hide} onPointerDown={show} onClick={go}>
      {text}
      <span className="strip" ref={strip} style={{ background: color }} aria-hidden="true">
        <span ref={inner}><span className="run">{(text + ' ✶ ').repeat(12)}</span></span>
      </span>
    </a>
  )
}
export default function FlowingMenu({ items, onPick }) {
  return <div className="fmenu">{items.map(([t, id], i) => <Row key={id} text={t} id={id} color={tint[i]} onPick={onPick} />)}</div>
}
