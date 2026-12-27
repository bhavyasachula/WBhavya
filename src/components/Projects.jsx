import { useEffect, useRef } from 'react'
import { gsap, still, lite } from '../lib'
import { projects, projectLabels as label } from '../data/projects'

// Round button with rotating text
const Orbit = ({ id, href, text, name, dark }) => (
  <a className={'orbit' + (dark ? ' dark' : '')} href={href} target="_blank" rel="noreferrer" aria-label={text + ': ' + name}>
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id={id} d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" /></defs>
      <text><textPath href={'#' + id} textLength="278">{(text + ' • ').toUpperCase().repeat(3)}</textPath></text>
    </svg>
    <i>↗</i>
  </a>
)

// Only the name, made huge. A new project needs just { name, demo } in data/projects.js
function Card({ p, i }) {
  const words = p.name.split(' '), longest = Math.max(...words.map(w => w.length), 6)
  let n = 0
  return (
    <article className={'p t' + (i % 3)} style={{ '--step': Math.min(i, 3), '--len': longest }}>
      {[0, 1, 2].map(r => <div key={r} className={'echo e' + r} aria-hidden="true">{(p.name + ' ✶ ').repeat(6)}</div>)}
      <i className="shade" aria-hidden="true" />
      <span className="num">{String(i + 1).padStart(2, '0')}</span>
      <h3 aria-label={p.name}>
        {words.map((w, k) => <span key={k} className="word" aria-hidden="true">{[...w].map((ch, j) => <b key={j} style={{ '--n': n++ }}>{ch}</b>)}</span>)}
      </h3>
      <div className="orbits">
        {p.code && <Orbit id={'code' + i} href={p.code} text={p.code.includes('github') ? 'GitHub' : label.code} name={p.name} dark />}
        {p.demo && <Orbit id={'demo' + i} href={p.demo} text={label.demo} name={p.name} />}
      </div>
    </article>
  )
}

export default function Projects() {
  const ref = useRef()
  useEffect(() => {
    if (still) return
    if (lite) {
      // no scroll-linked work on phones: letters play once in CSS when their card appears
      const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target) } }), { threshold: .25 })
      ref.current.querySelectorAll('.p').forEach(card => { card.classList.add('wait'); seen.observe(card) })
      return () => seen.disconnect()
    }
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.p')
      cards.forEach((card, i) => {
        // dim with an overlay (opacity) instead of a CSS filter, which was repainting every frame
        if (cards[i + 1]) {
          const st = { trigger: cards[i + 1], start: 'top bottom', end: 'top 100px', scrub: true }
          gsap.to(card, { scale: .93, transformOrigin: '50% 0', ease: 'none', scrollTrigger: st })
          gsap.to(card.querySelector('.shade'), { opacity: .45, ease: 'none', scrollTrigger: { ...st } })
        }
        card.querySelectorAll('.echo').forEach((row, r) => gsap.fromTo(row, { xPercent: r % 2 ? -30 : 0 },
          { xPercent: r % 2 ? 0 : -30, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } }))
        gsap.from(card.querySelectorAll('h3 b'), { yPercent: 115, rotate: 12, stagger: .035, duration: .8, ease: 'back.out(1.6)',
          scrollTrigger: { trigger: card, start: 'top 65%' } })
      })
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <section id="work" ref={ref}><h2>{label.title}</h2>
      {projects.map((p, i) => <Card key={p.name} p={p} i={i} />)}
    </section>
  )
}
