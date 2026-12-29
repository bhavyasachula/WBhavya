import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
import { gsap, still, lite } from '../lib'
import { content } from '../data/content'
const { name, bands } = content.hero

const SHEET_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Renders the exact crisp poster canvas at rest, and runs a physical shockwave + ripple
// displacement across the text whenever the user clicks to morph the object.
const SHEET_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uAspect;
  uniform float uTime;
  uniform float uActive;
  uniform vec4 uRipples[3]; // xy = uv center, z = startTime, w = strength

  void main() {
    if (uActive < 0.5) {
      gl_FragColor = texture2D(uMap, vUv);
      #include <colorspace_fragment>
      return;
    }

    vec2 uv = vUv;
    vec2 disp = vec2(0.0);
    float ringShade = 0.0;

    for (int i = 0; i < 3; i++) {
      float strength = uRipples[i].w;
      if (strength <= 0.001) continue;

      float age = uTime - uRipples[i].z;
      if (age < 0.0 || age > 1.35) continue;

      vec2 diff = vUv - uRipples[i].xy;
      vec2 scaled = vec2(diff.x * uAspect, diff.y);
      float dist = length(scaled);
      vec2 dir = dist > 0.0001 ? scaled / dist : vec2(0.0);

      // Fast initial thud burst that decelerates naturally as the wave expands
      float radius = 0.04 + (1.0 - exp(-age * 2.6)) * 1.35;
      float band = dist - radius;

      // Primary shockwave envelope + secondary trailing wave
      float decay = exp(-age * 2.55) * strength;
      float width = 0.055 + age * 0.05;
      float env = exp(-(band * band) / (width * width));
      float wave = sin(band * 46.0 - age * 14.0) * env;

      // Secondary trailing ripple slightly behind the main wavefront
      float band2 = dist - max(0.0, radius - 0.11);
      float env2 = exp(-(band2 * band2) / ((width * 0.85) * (width * 0.85)));
      float wave2 = sin(band2 * 52.0 - age * 12.0) * env2 * 0.45;

      float totalWave = (wave + wave2) * decay;
      disp += vec2(dir.x / max(uAspect, 0.001), dir.y) * totalWave * 0.036;

      // Subtle monochrome acoustic ring shadow along the wavefront crest
      float crest = exp(-(band * band) / (0.00075 + age * 0.0022)) * decay;
      float crest2 = exp(-(band2 * band2) / (0.0006 + age * 0.0018)) * decay * 0.45;
      ringShade += (crest + crest2);
    }

    vec2 sampleUv = clamp(uv - disp, 0.001, 0.999);
    vec4 tex = texture2D(uMap, sampleUv);

    // Subtle pressure-ring shading in neutral ink grey (stays clean on white paper)
    tex.rgb = mix(tex.rgb, vec3(0.11, 0.114, 0.125), clamp(ringShade * 0.16, 0.0, 0.22));

    gl_FragColor = tex;
    #include <colorspace_fragment>
  }
`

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
    try { r = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }) } catch { header.classList.add('flat'); return }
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
    const pmrem = new THREE.PMREMGenerator(r)
    const envRT = pmrem.fromEquirectangular(env)
    scene.environment = envRT.texture

    // the name is painted into the scene so the glass can refract it & ripples can bend it
    const paper = document.createElement('canvas'), ink = paper.getContext('2d')
    const rippleUniforms = [
      new THREE.Vector4(0.5, 0.5, -10, 0),
      new THREE.Vector4(0.5, 0.5, -10, 0),
      new THREE.Vector4(0.5, 0.5, -10, 0),
    ]
    const sheetUniforms = {
      uMap: { value: null },
      uAspect: { value: 1 },
      uTime: { value: 0 },
      uActive: { value: 0 },
      uRipples: { value: rippleUniforms },
    }
    const sheetGeo = new THREE.PlaneGeometry(1, 1)
    const sheetMat = new THREE.ShaderMaterial({
      vertexShader: SHEET_VERT,
      fragmentShader: SHEET_FRAG,
      uniforms: sheetUniforms,
      depthWrite: false,
    })
    const sheet = new THREE.Mesh(sheetGeo, sheetMat)
    sheet.position.z = -1.5; scene.add(sheet)

    // Pre-compile both faceted and smooth glass materials once so clicking NEVER stalls shaders
    const glassOpts = {
      transmission: 1, thickness: 1.2, ior: 1.45, roughness: 0.04,
      clearcoat: 1, clearcoatRoughness: 0.25, dispersion: 4,
    }
    const glassFlat = new THREE.MeshPhysicalMaterial({ ...glassOpts, flatShading: true })
    const glassSmooth = new THREE.MeshPhysicalMaterial({ ...glassOpts, flatShading: false })

    // Lightweight, zero-lag sculpted glass objects
    const pts = [new THREE.Vector3(0, -1.15, 0)]
    const ring = (count, radius, y, turn = 0) => { for (let i = 0; i < count; i++) { const a = (i + turn) / count * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius)) } }
    ring(8, 0.68, 0.66)          // table
    ring(8, 1.02, 0.43, 0.5)     // crown facets
    ring(16, 1.25, 0.16)         // girdle
    ring(8, 0.62, -0.55, 0.5)    // pavilion
    const diamond = new ConvexGeometry(pts)
    const knot = new THREE.TorusKnotGeometry(0.64, 0.22, lite ? 64 : 96, lite ? 12 : 16, 2, 3)
    const prism = new THREE.IcosahedronGeometry(1.06, 0)
    const octa = new THREE.OctahedronGeometry(1.16, 0)
    const torus = new THREE.TorusGeometry(0.8, 0.38, lite ? 20 : 28, lite ? 48 : 72)
    const sphere = new THREE.SphereGeometry(1.02, lite ? 28 : 40, lite ? 20 : 28)

    const shapes = [diamond, knot, prism, octa, torus, sphere]
    const isFaceted = [true, false, true, true, false, false]
    const edgeGeos = [
      new THREE.EdgesGeometry(diamond, 10),
      null,
      new THREE.EdgesGeometry(prism, 10),
      new THREE.EdgesGeometry(octa, 10),
      null,
      null,
    ]

    const gem = new THREE.Mesh(diamond, glassFlat); scene.add(gem)
    // fine grey facet lines on faceted shapes so they read against plain white
    const edgeMat = new THREE.LineBasicMaterial({ color: '#4a4a52', transparent: true, opacity: 0.35 })
    const lines = new THREE.LineSegments(edgeGeos[0], edgeMat); gem.add(lines)

    // Pre-allocated 3D thud shockwave rings (reused on click, zero runtime allocations)
    const ringGeo = new THREE.RingGeometry(0.92, 1.0, 48)
    const ringPool = [0, 1].map(() => {
      const mat = new THREE.MeshBasicMaterial({
        color: '#1c1d20',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      })
      const mesh = new THREE.Mesh(ringGeo, mat)
      mesh.position.z = -1.35
      mesh.visible = false
      scene.add(mesh)
      return { mesh, mat, start: -10, delay: 0, x: 0, y: 0 }
    })

    const soft = document.createElement('canvas'); soft.width = soft.height = 128
    const so = soft.getContext('2d'), fade = so.createRadialGradient(64, 64, 0, 64, 64, 64)
    fade.addColorStop(0, 'rgba(0,0,0,.28)'); fade.addColorStop(1, 'rgba(0,0,0,0)'); so.fillStyle = fade; so.fillRect(0, 0, 128, 128)
    const shadowTex = new THREE.CanvasTexture(soft)
    const shadowGeo = new THREE.PlaneGeometry(1, 1)
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })
    const shadow = new THREE.Mesh(shadowGeo, shadowMat)
    scene.add(shadow)

    // Pre-warm both glass shaders on the first frame so first click has zero hitch
    gem.material = glassSmooth; r.compile(scene, cam); gem.material = glassFlat

    let w = 0, h = 0, H = 1, W = 1, middle = 0
    const layout = () => {
      if (w === c.clientWidth && h === c.clientHeight && sheetUniforms.uMap.value) return
      w = c.clientWidth; h = c.clientHeight
      if (!w || !h) return
      const dpr = Math.min(devicePixelRatio, w <= 760 ? 1.25 : 1.5)
      r.transmissionResolutionScale = lite ? 0.45 : 0.75
      r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix()
      H = 24 * Math.tan(17.5 * Math.PI / 180); W = H * cam.aspect
      const depth = (12 - sheet.position.z) / 12
      sheet.scale.set(W * depth, H * depth, 1)
      sheetUniforms.uAspect.value = cam.aspect
      paper.width = w * dpr; paper.height = h * dpr; ink.setTransform(dpr, 0, 0, dpr, 0, 0)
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
      sheetUniforms.uMap.value?.dispose()
      const t = new THREE.CanvasTexture(paper); t.colorSpace = THREE.SRGBColorSpace
      sheetUniforms.uMap.value = t
    }
    document.fonts.ready.then(() => { w = 0; layout() })
    const watch = new ResizeObserver(layout); watch.observe(c)

    let px = null, py = 0, kind = 0, start = null, raf
    let thudAt = -10, rippleIdx = 0, nowSec = 0

    const triggerThud = (uvX, uvY) => {
      const tNow = nowSec
      thudAt = tNow

      // Fire backdrop displacement wave ripple from click/gem location
      const slot = rippleUniforms[rippleIdx]
      slot.set(uvX, uvY, tNow, 1.0)
      rippleIdx = (rippleIdx + 1) % rippleUniforms.length

      // Fire primary + trailing 3D shockwave rings centered at the gem
      ringPool[0].start = tNow
      ringPool[0].delay = 0
      ringPool[0].x = gem.position.x
      ringPool[0].y = gem.position.y
      ringPool[1].start = tNow
      ringPool[1].delay = 0.085
      ringPool[1].x = gem.position.x
      ringPool[1].y = gem.position.y
    }

    const move = ev => { const b = c.getBoundingClientRect(); px = (ev.clientX - b.left) / b.width - 0.5; py = 0.5 - (ev.clientY - b.top) / b.height }
    const down = ev => { start = [ev.clientX, ev.clientY]; move(ev) }
    const up = ev => {
      if (start && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 8) {
        kind = (kind + 1) % shapes.length
        gem.geometry = shapes[kind]
        gem.material = isFaceted[kind] ? glassFlat : glassSmooth
        if (edgeGeos[kind]) {
          lines.geometry = edgeGeos[kind]
          lines.visible = true
        } else {
          lines.visible = false
        }
        const b = c.getBoundingClientRect()
        const uvX = Math.max(0, Math.min(1, (ev.clientX - b.left) / b.width))
        const uvY = Math.max(0, Math.min(1, 1 - (ev.clientY - b.top) / b.height))
        triggerThud(uvX, uvY)
      }
      start = null
    }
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
      nowSec = T

      // Update backdrop ripple shader only while a wave is alive (zero GPU cost at rest)
      let anyRipple = 0
      for (let i = 0; i < 3; i++) {
        const slot = rippleUniforms[i]
        if (slot.w > 0 && T - slot.z < 1.35) {
          anyRipple = 1
        } else if (slot.w > 0) {
          slot.w = 0
        }
      }
      sheetUniforms.uTime.value = T
      sheetUniforms.uActive.value = still ? 0 : anyRipple

      // Heavy damped thud physics: instant impact squash + z-punch + elastic recoil
      const thudAge = T - thudAt
      let thudScaleX = 1, thudScaleY = 1, thudScaleZ = 1
      let thudZ = 0, thudSpin = 0, camPunchY = 0, camPunchZ = 0, shadowThump = 1
      if (!still && thudAge >= 0 && thudAge < 0.85) {
        const env = Math.exp(-thudAge * 6.8)
        // Quick squash-in then heavy spring pop-out
        const squash = -Math.sin(thudAge * 24.0) * env
        const punch = Math.exp(-thudAge * 12.0)
        thudScaleX = 1 + squash * 0.22 + punch * 0.12
        thudScaleY = 1 - squash * 0.20 + punch * 0.08
        thudScaleZ = 1 + squash * 0.16
        thudZ = -punch * 0.85 + Math.sin(thudAge * 18.0) * env * 0.25
        thudSpin = env * 2.2
        // Subtle bass-thump camera nudge
        const camEnv = Math.exp(-thudAge * 13.5)
        camPunchY = -Math.sin(thudAge * 28.0) * camEnv * 0.09
        camPunchZ = camEnv * 0.18
        shadowThump = 1 + punch * 0.45
      }

      cam.position.y = camPunchY
      cam.position.z = 12 + camPunchZ

      // Update 3D shockwave rings
      for (let i = 0; i < ringPool.length; i++) {
        const rp = ringPool[i]
        const age = T - rp.start - rp.delay
        if (!still && age >= 0 && age < 0.85) {
          const p = age / 0.85
          const easeOut = 1 - Math.pow(1 - p, 3)
          const rSize = (mob ? W * 0.22 : W * 0.12) + easeOut * Math.max(W, H) * (i === 0 ? 0.58 : 0.44)
          rp.mesh.visible = true
          rp.mesh.position.set(rp.x, rp.y, -1.35)
          rp.mesh.scale.setScalar(rSize)
          rp.mat.opacity = (1 - p) * (1 - p) * (i === 0 ? 0.22 : 0.12)
        } else if (rp.mesh.visible) {
          rp.mesh.visible = false
        }
      }

      // rests in the middle of the name, follows your pointer when you're there
      const ry = 0.5 - middle / h
      const tx = px === null ? Math.sin(T * 0.5) * W * (mob ? 0.14 : 0.16) : px * W
      const ty = px === null ? ry * H + Math.sin(T * 0.8) * 0.25 : py * H
      gem.position.x += (tx - gem.position.x) * 0.07
      gem.position.y += (ty - gem.position.y) * 0.07
      gem.position.z = thudZ

      const baseScale = mob ? Math.min(W * 0.22, H * 0.11) : Math.min(W * 0.1, H * 0.18)
      gem.scale.set(baseScale * thudScaleX, baseScale * thudScaleY, baseScale * thudScaleZ)
      gem.rotation.set(
        0.35 + Math.sin(T * 0.6) * 0.15,
        T * 0.35 + (tx - gem.position.x) * 0.3 + thudSpin,
        Math.sin(T * 0.4) * 0.3
      )
      shadow.position.set(gem.position.x, gem.position.y - baseScale * 1.55, -1.2)
      shadow.scale.set(baseScale * 2.6 * shadowThump, baseScale * 0.55 * shadowThump, 1)
      shadowMat.opacity = Math.min(1, 0.85 + (shadowThump - 1) * 0.7)
      r.render(scene, cam)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf); watch.disconnect(); removeEventListener('scroll', onScroll)
      header.removeEventListener('pointermove', move); c.removeEventListener('pointerdown', down); c.removeEventListener('pointerup', up); header.removeEventListener('pointerleave', leave)
      shapes.forEach(s => s.dispose()); edgeGeos.forEach(eg => eg?.dispose()); ringGeo.dispose(); sheetGeo.dispose(); shadowGeo.dispose()
      glassFlat.dispose(); glassSmooth.dispose(); edgeMat.dispose(); sheetMat.dispose(); shadowMat.dispose(); ringPool.forEach(rp => rp.mat.dispose())
      sheetUniforms.uMap.value?.dispose(); shadowTex.dispose(); env.dispose(); envRT.dispose(); pmrem.dispose()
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