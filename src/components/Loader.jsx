import { useEffect, useRef, useState } from 'react'
import { gsap, still } from '../lib'
import { content } from '../data/content'
const line = content.loader.ticker.repeat(4)

export default function Loader() {
  const ref = useRef(), [done, setDone] = useState(still), [n, setN] = useState(0)
  useEffect(() => {
    if (still) return
    const o = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to('.tk', { xPercent: -20, duration: 2.4, ease: 'none' })
      gsap.to(o, { v: 100, duration: 1.6, onUpdate: () => setN(Math.round(o.v)),
        onComplete: () => gsap.to(ref.current, { yPercent: -100, duration: 0.7, ease: 'power4.inOut', onComplete: () => setDone(true) }) })
    }, ref)
    return () => ctx.revert()
  }, [])
  if (done) return null
  return <div id="pre" ref={ref} aria-hidden="true"><div className="tk">{line}</div><b>{n}%</b><div className="tk rev">{line}</div></div>
}
