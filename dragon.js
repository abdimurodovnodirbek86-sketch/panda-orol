import * as THREE from 'three'
import { createHero } from './hero.js'

const V = THREE.Vector3, S = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp
const SHOTS = [
  [0, 3.5, [0, 10, 32], [0, 2.6, 11.5], [0, 1.5, 0], [0, 1.7, 0]],
  [3.5, 7.5, [0, 2, 12], [1.2, 1.4, 14.5], [0.8, 2.5, -1], [1.2, 3.4, -2]],
  [7.5, 9.4, [-0.5, 3, 11], [-0.5, 2.4, 10], [-0.3, 2.8, 0], [-0.3, 2.2, 0]],
  [9.4, 11.5, [-2, 1.8, 7.5], [-0.8, 1.6, 6], [-0.4, 1.2, 0], [-0.4, 1.1, 0]],
  [11.5, 13, [0, 2.2, 12], [0.5, 2, 13.5], [0.8, 2.4, -1], [1, 2.8, -1.5]],
  [13, 15, [-4.5, 2, 10.5], [-5, 2.4, 9.5], [0.8, 2.2, -0.5], [0.2, 1.8, 0]],
  [15, 18, [-1, 1.7, 7.5], [-0.9, 1.4, 5.6], [-0.6, 1.2, 0.4], [-0.8, 1, 0.6]],
]
const SUBS = [[0, 3.6, 'At age 16, everyone gets a magic dragon...'], [3.8, 7.6, 'Jack got a GIANT White Dragon! “Your turn, loser!”'],
  [7.8, 11.4, 'A tiny shadow dragon?! Everyone laughed...'], [11.5, 14.9, 'Jack attacked with FIRE! 😱🔥'], [15, 19, 'What happens next?! 😱', 'Part 2 tomorrow! Subscribe ❤️']]
const LINES = [[0.2, 4.1, 'hero', 'In our kingdom, at age sixteen, everyone gets a magic dragon. Today is my turn.'],
  [4.3, 8, 'jack', "Haha! Look at my giant dragon! You're a total loser, it's your turn!"], [11.6, 13.2, 'jack', "Let's battle our dragons! Attack!"]]

export function createEpisode({ scene, camera, hero: main }) {
  const BASE = new V(0, 140, 0)
  const root = new THREE.Group(); root.position.copy(BASE); root.visible = false; scene.add(root)
  const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, ...o })
  const glow = (c, k = 1.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false })
  const add = (geo, mat, x = 0, y = 0, z = 0, p = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m }
  const group = (p = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g }
  const ball = (r) => new THREE.SphereGeometry(r, 18, 14)
  const oval = (p, mat, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(ball(r), mat, x, y, z, p); m.scale.set(sx, sy, sz); return m }

  // tog' cho'qqisidagi maydon
  const rock = std(0x4a415c, { flatShading: true }), rune = glow(0x8a5cff, 1.6)
  add(new THREE.CylinderGeometry(9, 9.6, 0.8, 40), std(0x6d627e), 0, -0.4, 0)
  add(new THREE.ConeGeometry(9.4, 18, 14), rock, 0, -9.8, 0).rotation.x = Math.PI
  for (const r of [3, 6, 8.4]) add(new THREE.TorusGeometry(r, 0.05, 6, 90), rune, 0, 0.02, 0).rotation.x = Math.PI / 2
  const flames = []
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * 0.6 + (i / 9) * Math.PI * 1.8, x = Math.cos(a) * 8.2, z = Math.sin(a) * 8.2, h = 2.5 + (i % 3)
    add(new THREE.CylinderGeometry(0.35, 0.65, h, 7), rock, x, h / 2, z)
    flames.push(add(new THREE.ConeGeometry(0.28, 0.8, 8), glow(0xff8a2a, 2), x, h + 0.4, z))
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = 64
  const g = cv.getContext('2d'), rg = g.createRadialGradient(32, 32, 2, 32, 32, 32)
  rg.addColorStop(0, '#fff'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64)
  const puff = new THREE.CanvasTexture(cv)
  const sprite = (color, opacity) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color, opacity, transparent: true, depthWrite: false })); root.add(s); return s }
  const clouds = Array.from({ length: 60 }, (_, i) => {
    const s = sprite(0x6f62a8, 0.6), a = i * 2.4, r = 14 + (i % 7) * 5
    s.position.set(Math.cos(a) * r, -5 - (i % 5) * 2 + (i % 11 === 0 ? 14 : 0), Math.sin(a) * r); s.scale.set(16, 6, 1); return s
  })
  const moon = new THREE.HemisphereLight(0xb9b0ff, 0x32243f, 1.6), key = new THREE.DirectionalLight(0xffe2c4, 1.4)
  key.position.set(3, 8, 10); root.add(moon, key, key.target)

  // ikki yigit: 16 yoshli qahramon va takabbur Jek
  const meshAdd = (geo, mat, x = 0, y = 0, z = 0, p) => add(geo, mat, x, y, z, p)
  const hero = createHero({ scene: root, add: meshAdd, std, glow, young: true })
  const jack = createHero({ scene: root, add: meshAdd, std, glow, young: true, look: { suit: 0xb5121b, lapel: 0xe8b23a, hair: 0xd9a441 } })

  // ajdar: kichkinasi va ulkani har xil tuzilgan
  const dragon = (big) => {
    const d = group(), skin = std(big ? 0xf4f1ea : 0x17131f, { roughness: 0.45 }), belly = std(big ? 0xe8bd55 : 0x3a2d55), horn = std(big ? 0xe8bd55 : 0x8d7bb0)
    const edge = glow(big ? 0xffd76a : 0x6a5cff, big ? 1 : 2.2)
    oval(d, skin, 0.7, 0, 0.85, 0, 1, 0.95, 1.25); oval(d, belly, 0.52, 0, 0.7, 0.45, 0.9, 0.9, 0.9)
    const n = big ? 5 : 1
    for (let i = 0; i < n; i++) oval(d, skin, 0.4 - i * 0.02, 0, 1.3 + i * 0.32, 0.6 + i * 0.14)
    const head = group(d, 0, big ? 3 : 1.75, big ? 1.35 : 0.8)
    oval(head, skin, 0.5, 0, 0, 0, 1, 0.92, 1)
    oval(head, skin, 0.3, 0, -0.08, 0.48, 1.05, 0.7, big ? 1.5 : 0.9)
    const jaw = group(head, 0, -0.26, 0.2); oval(jaw, belly, 0.24, 0, 0, 0.26, 1.1, 0.4, big ? 1.6 : 1)
    const eyes = [-1, 1].map((x) => {
      const e = oval(head, glow(big ? 0xff9a2a : 0x8f6bff, 2), big ? 0.09 : 0.14, x * 0.24, 0.1, 0.42)
      oval(e, glow(0x05030a, 1), big ? 0.045 : 0.075, 0, 0, big ? 0.06 : 0.09, 0.6, 1, 1)
      // kichkinada qayrilgan shox, ulkanida uzun to'g'ri shox
      const h = big ? add(new THREE.ConeGeometry(0.11, 1.1, 8), horn, x * 0.28, 0.55, -0.35, head) : add(new THREE.TorusGeometry(0.19, 0.06, 8, 20, 4.2), horn, x * 0.38, 0.38, -0.08, head)
      if (big) h.rotation.set(-0.8, 0, -x * 0.25); else h.rotation.set(0, Math.PI / 2, 0.3)
      for (const z of [-0.35, 0.45]) oval(d, skin, 0.2, x * 0.45, 0.2, z, 1, 1.2, 1.2)
      return e
    })
    const shape = new THREE.Shape()
    shape.moveTo(0, 0); shape.lineTo(1, 0.9); shape.lineTo(2.3, 0.7); shape.quadraticCurveTo(1.8, 0.3, 1.9, -0.2); shape.quadraticCurveTo(1.3, 0.1, 1.1, -0.45); shape.quadraticCurveTo(0.6, -0.1, 0, -0.35)
    const geo = new THREE.ShapeGeometry(shape)
    const wings = [-1, 1].map((x) => {
      const w = group(d, x * 0.45, 1.2, -0.15), s = group(w); s.scale.set(x * (big ? 1.5 : 0.7), big ? 1.5 : 0.7, 1)
      add(geo, std(big ? 0xfff3cf : 0x2a1f48, { side: 2, emissive: big ? 0x332a10 : 0x140a30 }), 0, 0, 0, s)
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(0, 0, 0), new V(1, 0.9, 0), new V(2.3, 0.7, 0)]), 16, 0.045, 6), edge, 0, 0, 0, s)
      return w
    })
    for (let i = 0; i < 7; i++) oval(d, skin, 0.34 - i * 0.04, Math.sin(i * 0.7) * 0.3, 0.55 - i * 0.05, -0.8 - i * 0.32)
    for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.09, 0.28, 6), horn, 0, 1.5 - i * 0.13, -0.1 - i * 0.28, d)
    return { d, head, jaw, eyes, wings }
  }
  const white = dragon(true), little = dragon(false)

  // chaqmoq, tutun, osmon nuri
  const bolt = group()
  let a = new V(0.3, 16, -0.5)
  for (let i = 1; i <= 10; i++) {
    const b = new V(i === 10 ? -0.5 : (i % 2 ? 0.7 : -0.5), 16 - i * 1.55, -0.2)
    const m = add(new THREE.CylinderGeometry(0.09, 0.09, a.distanceTo(b), 6), glow(0x9a7bff, 3), 0, 0, 0, bolt)
    m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()); a = b
  }
  const flash = new THREE.PointLight(0x8a6bff, 0, 25); flash.position.set(0, 3, 1); root.add(flash)
  const smoke = Array.from({ length: 16 }, () => sprite(0x5b4d80, 0.7))
  const beam = add(new THREE.CylinderGeometry(1.8, 1.8, 20, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: 2 }), 3.6, 10, -4)

  // olov: og'izdan qahramonga qarab
  const N = 320, fire = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), N)
  const col = new THREE.Color(), o = new THREE.Object3D()
  for (let i = 0; i < N; i++) fire.setColorAt(i, col.set([0xff3b00, 0xff7a00, 0xffb300, 0xffe066][i % 4]))
  fire.frustumCulled = false; root.add(fire)
  const fireLight = new THREE.PointLight(0xff7a1f, 0, 14); root.add(fireLight)
  const arrow = group()
  add(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 10), glow(0xff2d4a), 0, 0.2, 0, arrow)
  add(new THREE.ConeGeometry(0.22, 0.32, 16), glow(0xff2d4a), 0, -0.15, 0, arrow).rotation.x = Math.PI

  let t0 = null, spoken = -1, sub = '', onSub = () => {}
  const mouth = new V(), target = new V(), tmp = new V(), look = new V()
  const update = (now) => {
    if (t0 === null) return
    const real = Math.min(now - t0, 18), t = Math.min(real, 15) // 15 s: kadr qotadi
    LINES.forEach(([from, , who, text], i) => {
      if (i <= spoken || real < from) return
      spoken = i
      if (!window.speechSynthesis) return
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-US'; u.volume = 1; u.pitch = who === 'hero' ? 1.15 : 0.7; u.rate = 1.3; speechSynthesis.speak(u)
    })
    const s = SUBS.find(([x, y]) => real >= x && real < y), text = s ? s[2] : ''
    if (text !== sub) { sub = text; onSub(s ? { a: s[2], b: s[3] } : null) }
    const line = LINES.find(([x, y]) => t >= x && t < y), talk = 0.3 + Math.abs(Math.sin(t * 14))
    main.root.visible = false

    // yigitlar
    const walk = S(t, 7.6, 8.5), scared = S(t, 13.2, 13.8)
    hero.root.position.set(mix(-1.6, 0, walk), 0, mix(0, 0.8, walk) - 0.3 * scared); hero.root.rotation.set(0, mix(0.35, 0, walk) + 0.5 * S(t, 11.4, 12), 0)
    hero.pose(t, t > 7.6 && t < 8.5, null, 0)
    hero.mouth.visible = line?.[2] === 'hero' || scared > 0; hero.mouth.scale.y = scared ? 1.2 : talk
    hero.arms.forEach((arm, i) => { if (scared) { arm.shoulder.rotation.set(-1.9 * scared, 0, (i ? -1 : 1) * 0.45); arm.elbow.rotation.x = -1.5 * scared } })
    jack.root.position.set(1.8, 0, 0); jack.root.rotation.set(0, -0.4 - 0.4 * S(t, 11.4, 12), 0)
    jack.pose(t, false, null, 0)
    const laugh = (t > 4.3 && t < 7.5) || (t > 9.8 && t < 11.4)
    jack.root.position.y = laugh ? Math.abs(Math.sin(t * 11)) * 0.1 : 0
    jack.mouth.visible = laugh || line?.[2] === 'jack'; jack.mouth.scale.y = talk
    if (laugh) { jack.arms[0].shoulder.rotation.set(-0.3, 0, -1.45); jack.arms[0].elbow.rotation.x = -0.1 }
    if (t > 11.5) { jack.arms[0].shoulder.rotation.set(-1.6, 0, -0.2); jack.arms[0].elbow.rotation.x = 0 }

    // oq ajdar tepadan qo'nadi
    const land = S(t, 3.5, 5)
    white.d.visible = t > 3.5
    white.d.position.set(3.6, mix(15, 1.4, land) + Math.sin(t * 2.6) * 0.3, -4)
    white.d.scale.setScalar(1.5); white.d.rotation.y = -0.45
    white.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (Math.sin(t * 5.2) * 0.45 + 0.1)))
    white.head.rotation.x = t > 13 ? 0.25 : Math.sin(t * 1.5) * 0.08
    white.jaw.rotation.x = t > 13 || (t > 5 && t < 6) ? 0.6 : 0.05
    beam.visible = t > 3.4 && t < 5.2

    // chaqmoq va kichkina ajdar
    const strike = t > 8.6 && t < 9.3
    bolt.visible = strike && Math.floor(t * 18) % 3 !== 0
    flash.intensity = bolt.visible ? 60 : 0
    smoke.forEach((m, i) => {
      const k = (t - 8.8) / 1.6
      m.visible = k > 0 && k < 1; m.position.set(Math.cos(i * 2.4) * (0.3 + k * 2), 0.3 + k * (0.5 + (i % 4) * 0.4), 0.3 + Math.sin(i * 2.4) * k)
      m.scale.setScalar(1 + k * 1.8); m.material.opacity = 0.7 * (1 - k)
    })
    const drop = S(t, 8.9, 9.6), hide = S(t, 9.9, 10.8), peek = S(t, 15, 15.6)
    little.d.visible = t > 8.9
    little.d.position.set(mix(-0.2, -0.95, hide) - 0.25 * peek, mix(3, 0, drop) + Math.abs(Math.sin(t * 16)) * 0.02 * hide, mix(1.7, -0.2, hide) + 1 * peek)
    little.d.scale.setScalar(0.7); little.d.rotation.y = 0.2
    little.head.rotation.set(0.25 * hide * (1 - peek), 0, Math.sin(t * 3) * 0.1)
    little.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * mix(Math.sin(t * 12) * 0.5, -0.55, hide)))
    const power = S(real, 15.1, 15.7)
    little.eyes.forEach((e) => e.scale.setScalar(1 + power * (0.5 + Math.sin(real * 9) * 0.12)))
    if (power) { flash.position.set(-1.1, 1.3, 1.6); flash.intensity = 14 * power } else flash.position.set(0, 3, 1)

    // olov: 14-soniyadan sekinlashadi, tegishiga sal qolganda qotadi
    white.d.updateMatrixWorld(true)
    root.worldToLocal(white.jaw.getWorldPosition(mouth)); target.set(hero.root.position.x, 1.5, hero.root.position.z + 0.2)
    const ft = t < 14 ? t - 13 : 1 + (t - 14) * 0.25, front = Math.min(0.92, Math.max(0, ft) * 0.75)
    fire.visible = t > 13
    for (let i = 0; i < N; i++) {
      const k = front * ((i / N + Math.max(0, ft) * 1.7) % 1), spread = 0.15 + k * 0.9
      o.position.copy(mouth).lerp(target, k)
      o.position.x += Math.sin(i * 12.9) * spread * 0.6; o.position.y += Math.cos(i * 7.3) * spread * 0.6; o.position.z += Math.sin(i * 4.1) * spread * 0.4
      o.scale.setScalar(0.6 + k * 2.2); o.rotation.set(i, ft * 6, 0); o.updateMatrix(); fire.setMatrixAt(i, o.matrix)
    }
    fire.instanceMatrix.needsUpdate = true
    fireLight.position.copy(mouth).lerp(target, front); fireLight.intensity = fire.visible ? 30 : 0

    flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(t * 13 + i) * 0.25, 1))
    clouds.forEach((c, i) => (c.position.x += Math.sin(t * 0.2 + i) * 0.004))
    arrow.visible = real > 15.4
    arrow.position.set(-1.25, -0.05 + Math.abs(Math.sin(real * 4)) * 0.2, 2)

    const [from, to, p1, p2, l1, l2] = SHOTS.find((q) => real <= q[1]), k = S(real, from, to)
    camera.position.set(...p1).lerp(tmp.set(...p2), k).add(BASE)
    look.set(...l1).lerp(tmp.set(...l2), k).add(BASE); camera.lookAt(look)
  }
  return {
    update,
    start: (now, cb) => { t0 = now; spoken = -1; sub = ''; onSub = cb; root.visible = true },
    stop: () => { window.speechSynthesis?.cancel(); t0 = null; root.visible = false; main.root.visible = true },
    get on() { return t0 !== null },
  }
}
