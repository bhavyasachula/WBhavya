import { useEffect, useState } from 'react'
import FlowingMenu from './FlowingMenu'
import { travel } from '../transition'
import { content } from '../data/content'
const { home, links } = content.nav

// Same hamburger bar on every screen size
export default function Nav() {
  const [menu, setMenu] = useState(false), [at, setAt] = useState(home)
  useEffect(() => {
    const scroll = () => {
      const hit = [...links].reverse().find(([, id]) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight / 2)
      setAt(hit ? hit[0] : home)
    }
    scroll(); addEventListener('scroll', scroll, { passive: true })
    return () => removeEventListener('scroll', scroll)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('locked', menu)
    const esc = e => e.key === 'Escape' && setMenu(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [menu])
  return (<>
    <nav className="island">
      <a href="#" onClick={e => { e.preventDefault(); travel(null, home) }} className="gyrowrap" aria-label="Back to top"><span className="gyro"><i /><i /><i /></span></a>
      <span className="where"><span key={at}>{at}</span></span>
      <button className={'burger' + (menu ? ' on' : '')} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu"><span /><span /></button>
    </nav>
    {menu && <FlowingMenu items={links} onPick={() => setMenu(false)} />}
  </>)
}
