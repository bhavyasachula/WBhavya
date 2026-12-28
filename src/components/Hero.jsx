import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
import { gsap, still, lite } from '../lib'
import { content } from '../data/content'
const { name, bands } = content.hero

export default function Hero() {
  const root = useRef(), canvas = useRef()

  // ribbons drift on their own, then speed up and reverse with your scroll
  useEffect(() => {
    if (still || lite) return // phones use a CSS animation for the ribbons, which cannot stutter
    const strips = [...root.current.querySelectorAll('.rib > div')]
    let off = 0, dir = -1, last = scrollY
    let widths = []
    const measure = () => { widths = strips.map(el => el.scrollWidth / 8) }
    document.fonts.ready.then(measure); addEventListener('resize', measure)
    const slide = () => {
      if (scrollY > innerHeight) return
      const d = scrollY - last; last = scrollY
      if (d) dir = d > 0 ? -1 : 1
      off += dir * (1 + Math.min(Math.abs(d) * 0.35, 16))
      strips.forEach((el, i) => {
        const loop = widths[i], o = i % 2 ? -off : off
        if (loop) el.style.transform = `translateX(${((o % loop) - loop) % loop}px)`
      })
    }
    gsap.ticker.add(slide)
    return () => { gsap.ticker.remove(slide); removeEventListener('resize', measure) }
  }, [])

  // frosted glass that softly blurs your name. Move to drag it around, tap to change its shape
  useEffect(() => {
    const c = canvas.current, header = root.current
    let r
    try { r = new THREE.WebGLRenderer({ canvas: c, antialias: true }) } catch { header.classList.add('flat'); return }
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    cam.position.z = 12
    scene.background = new THREE.Color('#ffffff')

    // soft neutral studio light, no colour
    const e = document.createElement('canvas'); e.width = 512; e.height = 256
    const g = e.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256)
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#cbcbcd'); gr.addColorStop(.7, '#4b4b50'); gr.addColorStop(1, '#161618')
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256)
    ;[20, 120, 205, 300, 390, 470].forEach((x, i) => { g.fillStyle = i % 2 ? '#ffffff' : '#3a3a40'; g.fillRect(x, 20, 26, 190) })
    const env = new THREE.CanvasTexture(e)
    env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.SRGBColorSpace
    scene.environment = new THREE.PMREMGenerator(r).fromEquirectangular(env).texture

    // the name is painted into the scene so the glass can refract it
    const paper = document.createElement('canvas'), ink = paper.getContext('2d')
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }))
    sheet.position.z = -1.5; scene.add(sheet)

    // roughness is what gives the dreamy blur: raise it for softer, lower it for clearer
    const glass = new THREE.MeshPhysicalMaterial({
      transmission: 1, thickness: 1.2, ior: 1.45, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.25,
      dispersion: 4,
    })
    // brilliant cut diamond (crown, girdle, pavilion), plus a sphere and a ring
    const pts = [new THREE.Vector3(0, -1.15, 0)]
    const ring = (count, radius, y, turn = 0) => { for (let i = 0; i < count; i++) { const a = (i + turn) / count * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius)) } }
    ring(8, 0.68, 0.66)          // table
    ring(8, 1.02, 0.43, 0.5)     // crown facets
    ring(16, 1.25, 0.16)         // girdle
    ring(8, 0.62, -0.55, 0.5)    // pavilion
    const diamond = new ConvexGeometry(pts) // flat facets straight from the points
    const shapes = [diamond, new THREE.SphereGeometry(1.05, 64, 48), new THREE.TorusGeometry(0.8, 0.42, 32, 96)]
    const gem = new THREE.Mesh(diamond, glass); scene.add(gem)
    glass.flatShading = true
    // fine grey facet lines, on the diamond only, so it reads against plain white
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(diamond, 10), new THREE.LineBasicMaterial({ color: '#4a4a52', transparent: true, opacity: 0.35 })); gem.add(lines)
    const soft = document.createElement('canvas'); soft.width = soft.height = 128
    const so = soft.getContext('2d'), fade = so.createRadialGradient(64, 64, 0, 64, 64, 64)
    fade.addColorStop(0, 'rgba(0,0,0,.28)'); fade.addColorStop(1, 'rgba(0,0,0,0)'); so.fillStyle = fade; so.fillRect(0, 0, 128, 128)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(soft), transparent: true, depthWrite: false, toneMapped: false }))
    scene.add(shadow)

    let w = 0, h = 0, H = 1, W = 1, middle = 0
    const layout = () => {
      if (w === c.clientWidth && h === c.clientHeight && sheet.material.map) return
      w = c.clientWidth; h = c.clientHeight
      const dpr = Math.min(devicePixelRatio, w <= 760 ? 1.25 : 1.5)
      r.transmissionResolutionScale = lite ? 0.5 : 1
      r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix()
      H = 24 * Math.tan(17.5 * Math.PI / 180); W = H * cam.aspect
      const depth = (12 - sheet.position.z) / 12
      sheet.scale.set(W * depth, H * depth, 1)
      paper.width = w * dpr; paper.height = h * dpr; ink.scale(dpr, dpr)
      ink.fillStyle = '#fff'; ink.fillRect(0, 0, w, h)
      // poster lockup: the name fills everything between the nav and the ribbons, on any screen
      const base = header.getBoundingClientRect(), pad = Math.max(16, w * 0.035), wide = w - pad * 2
      const top = 92, bottom = Math.min(...[...header.querySelectorAll('.rib')].map(el => el.getBoundingClientRect().top - base.top)) - 14
      const gap = Math.max(10, h * 0.018), rowH = (bottom - top - gap * (name.length - 1)) / name.length
      ink.font = '200px Anton'; ink.textBaseline = 'alphabetic'; ink.textAlign = 'left'; ink.fillStyle = '#1c1d20'
      const sizes = name.map(word => { const m = ink.measureText(word); return { word, width: m.width, left: m.actualBoundingBoxLeft, asc: m.actualBoundingBoxAscent } })
      const rows = sizes.map(z => { const sx = wide / z.width, sy = Math.min(rowH / z.asc, sx * 2.6); return { ...z, sx, sy, tall: z.asc * sy } })
      const total = rows.reduce((t, r) => t + r.tall, 0) + gap * (rows.length - 1)
      let y = top + Math.max(0, bottom - top - total) / 2
      rows.forEach(r => {
        ink.save(); ink.translate(pad, y + r.tall); ink.scale(r.sx, r.sy); ink.fillText(r.word, r.left, 0); ink.restore()
        y += r.tall + gap
      })
      middle = (top + bottom) / 2
      sheet.material.map?.dispose()
      const t = new THREE.CanvasTexture(paper); t.colorSpace = THREE.SRGBColorSpace
      sheet.material.map = t; sheet.material.needsUpdate = true
    }
    document.fonts.ready.then(() => { w = 0; layout() })
    const watch = new ResizeObserver(layout); watch.observe(c)

    let px = null, py = 0, kind = 0, pop = 0, start = null, raf
    const move = ev => { const b = c.getBoundingClientRect(); px = (ev.clientX - b.left) / b.width - 0.5; py = 0.5 - (ev.clientY - b.top) / b.height }
    const down = ev => { start = [ev.clientX, ev.clientY]; move(ev) }
    const up = ev => { if (start && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 8) { kind = (kind + 1) % shapes.length; gem.geometry = shapes[kind]; lines.visible = kind === 0; glass.flatShading = kind === 0; glass.needsUpdate = true; pop = 1 } start = null }
    const leave = () => { px = null }
    header.addEventListener('pointermove', move); c.addEventListener('pointerdown', down); c.addEventListener('pointerup', up); header.addEventListener('pointerleave', leave)

    // on phones: 30 frames a second, and no drawing at all while the page is scrolling
    let scrolledAt = 0, drawnAt = 0
    const onScroll = () => { scrolledAt = performance.now() }
    addEventListener('scroll', onScroll, { passive: true })
    const draw = t => {
      raf = requestAnimationFrame(draw)
      if (lite && (t - scrolledAt < 180 || t - drawnAt < 32)) return
      drawnAt = t
      if (scrollY > h * 0.85 || !w || document.documentElement.classList.contains('locked')) return
      const T = still ? 0 : t / 1000, mob = w <= 760
      // rests in the middle of the name, follows your pointer when you're there
      const ry = 0.5 - middle / h
      const tx = px === null ? Math.sin(T * 0.5) * W * (mob ? 0.14 : 0.16) : px * W
      const ty = px === null ? ry * H + Math.sin(T * 0.8) * 0.25 : py * H
      gem.position.x += (tx - gem.position.x) * 0.07; gem.position.y += (ty - gem.position.y) * 0.07
      pop *= 0.9
      gem.scale.setScalar((mob ? Math.min(W * 0.22, H * 0.11) : Math.min(W * 0.1, H * 0.18)) * (1 + pop * 0.25))
      gem.rotation.set(0.35 + Math.sin(T * 0.6) * 0.15, T * 0.35 + (tx - gem.position.x) * 0.3 + pop * 2, Math.sin(T * 0.4) * 0.3)
      const size = gem.scale.x
      shadow.position.set(gem.position.x, gem.position.y - size * 1.55, -1.2); shadow.scale.set(size * 2.6, size * 0.55, 1)
      r.render(scene, cam)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf); watch.disconnect(); removeEventListener('scroll', onScroll)
      header.removeEventListener('pointermove', move); c.removeEventListener('pointerdown', down); c.removeEventListener('pointerup', up); header.removeEventListener('pointerleave', leave)
      r.dispose()
    }
  }, [])

  return (
    <header ref={root}>
      <h1>{name.map(n => <span key={n}>{n}</span>)}</h1>
      <canvas ref={canvas} aria-hidden="true" />
      {bands.map((t, i) => <div key={t} className={'rib ' + 'ab'[i]} aria-hidden="true"><div>{t.repeat(lite ? 4 : 8)}</div></div>)}
    </header>
  )
}