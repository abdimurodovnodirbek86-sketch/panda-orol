import * as THREE from 'three'
import { createHero } from './hero.js'
import { createCourt } from './court.js'

const V = THREE.Vector3, S = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp
// [boshi, oxiri, kamera1, kamera2, nishon1, nishon2] (haqiqiy soniyalar)
const SHOTS = [
  [0, 2, [-1, 1.9, 8], [-0.8, 1.5, 6], [0.2, 1.3, 0.3], [0, 1.2, 0.3]],
  [2, 3.2, [2.4, 2.3, 4.4], [2.5, 2.3, 3.6], [2.6, 2.1, 0], [2.6, 2.2, 0]],
  [3.2, 4.3, [0.6, 4, -4.5], [0.3, 4.1, -5.5], [0, 4.1, -10.6], [0, 4.1, -10.6]],
  [4.3, 5.5, [-5, 3.5, -2], [-3, 3.5, -2.5], [-5.5, 2.8, -10], [-4, 2.8, -10]],
  [5.5, 8, [-1, 0.5, 8], [-2, 0.8, 11], [-1, 2, -0.5], [-2.4, 4, -2.5]],
  [8, 10.5, [-10, 4, 8], [4, 4, 10], [-2.7, 4.5, -2.8], [-2.7, 4.5, -2.8]],
  [10.5, 13.5, [-2, 0.5, 11], [-1, 3, 17], [-2.7, 4.5, -2.8], [-1, 4, -5]],
  [13.5, 16, [1.8, 2, 5], [2.2, 2.2, 4], [2.6, 2, 0], [2.6, 2.1, 0]],
  [16, 18.5, [0, 3, 17], [-1, 3, 15], [0.8, 3, -2], [0.5, 3, -1.5]],
  [18.5, 21.5, [-5, 2, 12], [-3, 3, 15], [-0.5, 3.8, -2.5], [0.8, 3.5, -2.5]],
  [21.5, 23.5, [-3, 1.6, 6.5], [-2, 1.8, 7.5], [-1.4, 2.2, 0], [-1, 2.6, -0.5]],
  [23.5, 26, [1, 3, 19], [2, 4, 18], [0.8, 3.8, -2], [1.5, 4, -2]],
  [26, 28.5, [3, 2.5, 6.5], [2.8, 1.8, 5], [2.6, 0.9, 0], [2.6, 0.8, 0]],
  [28.5, 30.5, [0, 4.2, -3.5], [0, 4, -5], [0, 4.1, -10.6], [0, 4.1, -10.6]],
  [30.5, 33.5, [0, 5, 16], [-1.5, 3, 10], [0, 2.5, -4], [-1.2, 1.9, 0]],
  [33.5, 38.1, [-0.9, 2.1, 6], [-0.9, 2.05, 4.2], [-1, 1.9, 1], [-0.95, 2, 1]],
]
// [boshi, oxiri, subtitr, pastki qator, diktor gapi]
const STORY = [
  [0, 5.5, 'HE SWALLOWED THE GIANT DRAGON’S FIRE?! 😱🔥', '', 'He swallowed the giant dragon fire?!'],
  [5.5, 13.5, 'He wasn’t weak... He was the ANCIENT SHADOW DRAGON! ⚡🐉', '', 'He was not weak. The little one... was the ancient shadow dragon!'],
  [13.7, 16, '“No! Attack him again!”', '', 'No! Attack him again!'],
  [16.2, 21.5, 'Even the Giant White Dragon trembled in fear! 😨', '', 'But one roar was enough. Even the giant white dragon trembled.'],
  [21.7, 28.5, 'ONE BLAST defeated Jack’s giant beast! 💥⚡', '', 'One blast defeated the giant beast.'],
  [28.7, 33.5, 'Everyone who laughed is cheering now! 👑✨', '', 'And everyone who laughed... is cheering now.'],
  [33.7, 39, 'Are you proud of him?', 'Subscribe for Part 3! ❤️🔥', 'Are you proud of him? Subscribe for part three!'],
]
const KEYS = [[0, 0], [5.5, 4], [13.5, 10], [21.5, 11], [28.5, 16], [33.5, 20], [38, 24]]
const warp = (x) => {
  const i = Math.max(1, KEYS.findIndex((k) => x <= k[0])), [a, b] = [KEYS[i - 1], KEYS[i]]
  return a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0]))
}
const femaleVoice = () => {
  const list = window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith('en')) || []
  return list.find((v) => /female|samantha|zira|aria|jenny|karen|victoria/i.test(v.name)) || list[0]
}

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
  const brows = (list, tilt, y) => list.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * tilt; b.position.y = y })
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

  // silliq ajdarlar: ingichkalashib boruvchi tana, parda yoki patli qanot
  const tube = (parent, mat, pts, radii, sides = 18) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V(...p))), seg = 60
    const geo = new THREE.TubeGeometry(curve, seg, 1, sides), p = geo.attributes.position, v = new V()
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, f = u * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(f)), r = mix(radii[k], radii[k + 1], f - k), c = curve.getPointAt(u)
      for (let j = 0; j <= sides; j++) {
        const n = i * (sides + 1) + j
        v.fromBufferAttribute(p, n).sub(c).multiplyScalar(r).add(c); p.setXYZ(n, v.x, v.y, v.z)
      }
    }
    geo.computeVertexNormals(); add(geo, mat, 0, 0, 0, parent); return curve
  }
  const lathe = (parent, mat, pts, sx, sy) => {
    const m = add(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28), mat, 0, 0, 0, parent)
    m.rotation.x = Math.PI / 2; m.scale.set(sx, 1, sy); return m
  }
  const cone = (p, mat, r, h, x, y, z, rx = 0, rz = 0) => { const m = add(new THREE.ConeGeometry(r, h, 10), mat, x, y, z, p); m.rotation.set(rx, 0, rz); return m }
  const dragon = (big) => {
    const d = group(), skin = std(big ? 0xf6f3ea : 0x2c1f57, { roughness: 0.35, metalness: 0.15 }), belly = std(big ? 0xe9c46a : 0x7a5bb5, { roughness: 0.5 })
    const horn = std(big ? 0xd9a62e : 0xe9dcc0, { metalness: big ? 0.6 : 0.1, roughness: 0.35 }), ivory = std(0xfffbee)
    const spine = big ? [[0.9, 0.5, -4.4], [1.1, 0.3, -3], [0, 0.6, -2], [0, 1.05, -0.8], [0, 1.15, 0.2], [0, 1.8, 0.95], [0, 2.6, 0.85], [0, 3.05, 1.25]]
      : [[0.6, 0.55, -1.7], [0.55, 0.2, -1.2], [0, 0.4, -0.75], [0, 0.65, -0.15], [0, 0.95, 0.3], [0, 1.45, 0.65]]
    const curve = tube(d, skin, spine, big ? [0.03, 0.18, 0.4, 0.75, 0.82, 0.45, 0.33, 0.3] : [0.04, 0.13, 0.26, 0.5, 0.36, 0.25])
    oval(d, belly, big ? 0.66 : 0.4, 0, big ? 0.85 : 0.55, big ? 0.3 : 0.15, 0.95, 0.9, 1.15)
    for (let i = 1; i < (big ? 16 : 6); i++) {
      const u = i / (big ? 17 : 8), p = curve.getPointAt(u), r = big ? 0.18 + Math.sin(u * Math.PI) * 0.6 : 0.12 + Math.sin(u * Math.PI) * 0.32
      cone(d, horn, big ? 0.09 : 0.06, big ? 0.38 : 0.18, p.x, p.y + r + 0.05, p.z, -0.4)
    }
    for (const x of [-1, 1]) for (const [z, y] of big ? [[0.55, 1], [-0.75, 1]] : [[0.3, 0.6], [-0.4, 0.55]]) {
      const w = big ? 0.55 : 0.27
      tube(d, skin, [[x * w * 0.6, y, z], [x * w * 1.3, y * 0.55, z + 0.2], [x * w * 1.15, 0.12, z + 0.1]], big ? [0.34, 0.2, 0.13] : [0.2, 0.14, 0.11], 10)
      oval(d, skin, big ? 0.2 : 0.13, x * w * 1.15, 0.11, z + 0.22, 1, 0.6, 1.4)
      for (const k of [-1, 0, 1]) cone(d, ivory, 0.035, 0.16, x * w * 1.15 + k * 0.09, 0.07, z + (big ? 0.52 : 0.4), Math.PI / 2)
    }
    const head = group(d, 0, big ? 3.15 : 1.68, big ? 1.4 : 0.75), jaw = group(head, 0, big ? -0.2 : -0.22, 0.12)
    if (big) {
      lathe(head, skin, [[0, -0.45], [0.33, -0.34], [0.46, 0], [0.36, 0.3], [0.24, 0.65], [0.22, 0.95], [0.12, 1.08], [0, 1.1]], 1, 0.72)
      lathe(jaw, belly, [[0, -0.2], [0.26, -0.05], [0.24, 0.3], [0.16, 0.75], [0.06, 0.95], [0, 0.97]], 1, 0.42)
      for (const x of [-1, 1]) {
        for (let i = 0; i < 5; i++) { cone(head, ivory, 0.035, 0.17, x * (0.21 - i * 0.012), -0.19, 0.45 + i * 0.13, Math.PI); cone(jaw, ivory, 0.028, 0.12, x * (0.19 - i * 0.016), 0.12, 0.4 + i * 0.11) }
        tube(head, horn, [[x * 0.22, 0.22, -0.1], [x * 0.38, 0.55, -0.55], [x * 0.42, 0.7, -1.15]], [0.13, 0.08, 0.01], 10)
        tube(head, skin, [[x * 0.18, 0.2, 0.15], [x * 0.3, 0.27, 0.35], [x * 0.2, 0.17, 0.62]], [0.05, 0.08, 0.03], 8)
        cone(head, horn, 0.08, 0.45, x * 0.45, -0.05, -0.2, -1.2, -x * 0.9)
      }
    } else {
      oval(head, skin, 0.52, 0, 0.04, 0, 1.05, 0.95, 0.95)
      oval(head, skin, 0.27, 0, -0.12, 0.4, 1.15, 0.75, 0.95)
      oval(jaw, belly, 0.2, 0, 0, 0.26, 1.15, 0.4, 1.1)
      for (const x of [-1, 1]) {
        tube(head, horn, [[x * 0.26, 0.4, -0.05], [x * 0.55, 0.68, -0.2], [x * 0.72, 0.45, -0.25], [x * 0.58, 0.3, -0.1]], [0.11, 0.08, 0.05, 0.01], 10)
        cone(head, ivory, 0.025, 0.09, x * 0.1, -0.24, 0.62, Math.PI)
        oval(head, glow(0x05030a, 1), 0.02, x * 0.08, -0.04, 0.66)
      }
      for (let i = 0; i < 5; i++) oval(head, belly, 0.13, (i - 2) * 0.09, 0.47 - Math.abs(i - 2) * 0.04, -0.05, 0.45, 1.6, 0.5).rotation.z = -(i - 2) * 0.35
      for (let i = 0; i < 4; i++) oval(d, belly, 0.14, 0.6 + (i - 1.5) * 0.08, 0.58 + (i % 2) * 0.06, -1.78, 0.5, 1.7, 0.6).rotation.x = -0.9
    }
    const eyes = [-1, 1].map((x) => {
      const e = group(head, x * (big ? 0.3 : 0.24), big ? 0.1 : 0.08, big ? 0.24 : 0.42)
      oval(e, glow(big ? 0xff7a1a : 0xffb21f, 1.3), big ? 0.1 : 0.17, 0, 0, 0, 1, 1.1, 0.65)
      oval(e, glow(0x0a0508, 1), big ? 0.05 : 0.1, x * 0.01, 0, big ? 0.07 : 0.085, big ? 0.35 : 0.85, 1.1, 0.4)
      oval(e, glow(0xffffff, 1), big ? 0.018 : 0.035, 0.04, 0.05, big ? 0.095 : 0.13)
      return e
    })
    const wings = [-1, 1].map((x) => {
      const w = group(d, x * (big ? 0.5 : 0.28), big ? 1.6 : 0.95, big ? 0.1 : -0.05), s = group(w); s.scale.x = x
      if (big) {
        const tips = [[4.3, 1.5], [4, 0.2], [2.9, -0.7], [1.5, -1.05]]
        const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.3, 1.35); sh.lineTo(2.5, 1.7); sh.lineTo(...tips[0])
        for (let i = 1; i < 4; i++) sh.quadraticCurveTo((tips[i - 1][0] + tips[i][0]) / 2 - 0.45, (tips[i - 1][1] + tips[i][1]) / 2 + 0.4, ...tips[i])
        sh.quadraticCurveTo(0.8, -0.3, 0, -0.5)
        const geo = new THREE.ShapeGeometry(sh, 12), p = geo.attributes.position
        for (let i = 0; i < p.count; i++) p.setZ(i, -Math.sin((p.getX(i) / 4.3) * Math.PI) * 0.45)
        geo.computeVertexNormals()
        add(geo, std(0xfbe7bd, { side: 2, emissive: 0x3a2a10, transparent: true, opacity: 0.94 }), 0, 0, 0, s)
        tube(s, skin, [[0, 0, 0], [1.3, 1.35, -0.35], [2.5, 1.7, -0.4]], [0.2, 0.14, 0.1], 10)
        for (const [tx, ty] of tips) tube(s, skin, [[2.5, 1.7, -0.4], [(2.5 + tx) / 2, (1.7 + ty) / 2 + 0.12, -0.42], [tx, ty, 0]], [0.09, 0.05, 0.01], 8)
        cone(s, horn, 0.07, 0.35, 2.55, 1.95, -0.4)
      } else {
        for (let i = 0; i < 9; i++) {
          const f = oval(s, i % 2 ? belly : skin, 0.3, 0.2 + i * 0.11, 0.16 + Math.sin((i / 8) * Math.PI) * 0.22 - 0.18, -i * 0.012, 0.3, 1.1 - Math.abs(i - 5) * 0.07, 0.12)
          f.rotation.z = 0.25 + i * 0.13
        }
        tube(s, skin, [[0, 0, 0], [0.55, 0.38, 0.03], [1.1, 0.25, -0.05]], [0.1, 0.07, 0.02], 8)
      }
      return w
    })
    return { d, head, jaw, eyes, wings }
  }
  const white = dragon(true), little = dragon(false)

  const makeBrows = (h, color) => [-1, 1].map((x) => add(new THREE.BoxGeometry(0.14, 0.035, 0.03), std(color), x * 0.13, 0.09, 0.345, h.head))
  const heroBrows = makeBrows(hero, 0x3b2215), jackBrows = makeBrows(jack, 0x9a6a1f)
  for (const h of [hero, jack]) { // kamzulga oltin naqsh va yelka bezagi
    const gold = std(0xf0b93a, { metalness: 0.8, roughness: 0.3 })
    for (const x of [-1, 1]) add(new THREE.SphereGeometry(0.19, 16, 10, 0, 6.3, 0, 1.6), h === jack ? gold : std(0x26324f), x * 0.6, 1.9, 0, h.root)
    add(new THREE.BoxGeometry(0.93, 0.1, 0.5), gold, 0, 1.12, 0, h.root)
  }

  // chaqmoq, tutun, osmon nuri
  const bolt = group()
  let a = new V(0.3, 16, -0.5)
  for (let i = 1; i <= 10; i++) {
    const b = new V(i === 10 ? -0.5 : (i % 2 ? 0.7 : -0.5), 16 - i * 1.55, -0.2)
    const m = add(new THREE.CylinderGeometry(0.09, 0.09, a.distanceTo(b), 6), glow(0x9a7bff, 2.4), 0, 0, 0, bolt)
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

  let voiceOn = true, t0 = null, spoken = -1, sub = '', onSub = () => {}
  const mouth = new V(), target = new V(), tmp = new V(), look = new V()
  const court = createCourt(root)
  const waves = [0, 1, 2].map(() => add(new THREE.TorusGeometry(1, 0.07, 8, 48), new THREE.MeshBasicMaterial({ color: 0x9ffcf0, transparent: true, depthWrite: false })))

  // yulduz nuri: firuza-oltin spiral zarba
  const ray = group(), core = add(new THREE.CylinderGeometry(0.22, 0.45, 1, 16, 1, true).translate(0, 0.5, 0), glow(0x2ff0d0, 1.6), 0, 0, 0, ray)
  const orbs = Array.from({ length: 36 }, (_, i) => add(ball(0.13), glow(i % 2 ? 0xffc83a : 0x7dfff0, 1.8), 0, 0, 0, ray))

  const update = (now) => {
    if (t0 === null) return
    const c = Math.min(now - t0, 38), t = warp(c)
    let quiet = !voiceOn
    STORY.forEach(([from, , , , text], i) => {
      if (i <= spoken || c < from) return
      spoken = i
      if (!window.speechSynthesis || !text || quiet) return
      const u = new SpeechSynthesisUtterance(text), voice = femaleVoice()
      if (voice) u.voice = voice
      u.lang = 'en-US'; u.pitch = 1.25; u.rate = 1.05; speechSynthesis.speak(u)
    })
    const s = STORY.find(([x, y]) => c >= x && c < y), text = s ? s[2] : ''
    if (text !== sub) { sub = text; onSub(s ? { a: s[2], b: s[3] } : null) }
    main.root.visible = false

    // yigitlar
    hero.root.position.set(-1.5, 0, 1); hero.root.rotation.set(0, t < 16 ? 0.7 : 0.1, 0); hero.pose(t, false, null, 0)
    const cmd = t > 10 && t < 14.5
    hero.mouth.visible = cmd || t > 16; hero.mouth.scale.y = cmd ? 1.3 : 0.8
    if (cmd) { hero.arms[1].shoulder.rotation.set(-1.55, 0, -0.15); hero.arms[1].elbow.rotation.x = 0 }
    brows(heroBrows, cmd ? -0.4 : 0.15, 0.1)
    const fall = S(t, 13.6, 14.3), shock = S(t, 1.2, 2)
    jack.root.position.set(2.6, fall * 0.2, 0.5 - 0.7 * S(t, 2.4, 3.2)); jack.root.rotation.set(-1.25 * fall, -0.35, 0); jack.pose(t, false, null, 0)
    jack.mouth.visible = shock > 0; jack.mouth.scale.y = 0.4 + shock * 1.4
    brows(jackBrows, 0.4 * shock, 0.09 + 0.05 * shock)
    if (shock && !fall) jack.arms.forEach((arm, i) => { arm.shoulder.rotation.set(-1.2, 0, (i ? 1 : -1) * 0.7); arm.elbow.rotation.x = -1.3 })

    // oq ajdar: hujum qiladi, keyin qo'rqib uchib ketadi
    const flee = S(t, 13.4, 16)
    white.d.visible = t < 16
    white.d.position.set(4.5 + flee * 9, 1.2 + flee * 11 + Math.sin(t * 3) * 0.2, -3 - flee * 10); white.d.scale.setScalar(1.4)
    white.d.rotation.y = mix(-0.98, 2.2, S(t, 13.4, 14.2))
    white.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (Math.sin(t * (flee ? 12 : 6)) * 0.45 + 0.1)))
    white.jaw.rotation.x = t < 1.8 ? 0.65 : 0.08

    // soya ajdarchasi: olovni yutadi, ulkanlashadi, yana kichrayadi
    const grow = S(t, 4.6, 8.5), back = S(t, 16, 18)
    const size = mix(mix(0.8, 2.5, grow), 0.45, back)
    a2.set(-0.3, 0.55, 0.3).lerp(b2.set(-2.8, 2.8, -2.8), grow).lerp(b2.set(-0.85, 1.72, 1.05), back)
    little.d.visible = true; little.d.position.copy(a2)
    little.d.position.y += Math.sin(t * 3) * 0.12 * (1 - back)
    little.d.scale.setScalar(size * (1 + 0.18 * S(t, 0.5, 1.4) * (1 - S(t, 1.8, 2.6))))
    little.d.rotation.y = mix(mix(2.18, 0.75, S(t, 6, 8)), 0.05, back)
    little.d.rotation.z = back * Math.sin(t * 2.5) * 0.1 * (1 - S(t, 20, 20.5))
    little.head.rotation.set(t > 4.6 && t < 10 ? -0.25 : 0, t > 18.3 && t < 20 ? -0.8 : 0, back * Math.sin(t * 4) * 0.12)
    little.jaw.rotation.x = (t > 0.15 && t < 2.2) || (t > 8 && t < 9.5) || (t > 11 && t < 13.8) ? 0.85 : 0.05
    little.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (t > 16.5 ? Math.sin(t * 2) * 0.15 - 0.4 : Math.sin(t * (grow ? 4 : 9)) * 0.45 + 0.2)))
    little.eyes.forEach((e) => e.scale.setScalar(1 + S(t, 20, 20.6) * 0.35))

    white.d.updateMatrixWorld(true); little.d.updateMatrixWorld(true)
    root.worldToLocal(white.jaw.getWorldPosition(mouth)); root.worldToLocal(little.jaw.getWorldPosition(target))

    // 0.0 s: olov yuzga sanchiladi, keyin hammasi og'izga so'riladi
    const eat = S(t, 0.3, 2.1), front = 0.9 + 0.1 * S(t, 0.2, 0.4)
    fire.visible = t < 2.2
    for (let i = 0; i < N; i++) {
      const k = mix(eat, front, (i / N + t * 1.9) % 1), spread = (0.2 + Math.sin(k * Math.PI) * 1.3) * (1 - eat * 0.7)
      o.position.copy(mouth).lerp(target, k)
      o.position.x += Math.sin(i * 12.9) * spread * 0.7; o.position.y += Math.cos(i * 7.3) * spread * 0.7; o.position.z += Math.sin(i * 4.1) * spread * 0.5
      o.scale.setScalar((1 + Math.sin(k * 3.14) * 2) * (1 - eat * 0.6)); o.rotation.set(i, t * 7, 0); o.updateMatrix(); fire.setMatrixAt(i, o.matrix)
    }
    fire.instanceMatrix.needsUpdate = true
    fireLight.position.copy(target); fireLight.intensity = fire.visible ? 30 * (1 - eat * 0.5) : 0

    // chaqmoq
    const storm = t > 4.4 && t < 9
    bolt.visible = storm && Math.floor(t * 14) % 4 === 0
    bolt.position.set(a2.x, a2.y - 2, a2.z); flash.position.set(a2.x, a2.y + 2, a2.z + 2); flash.intensity = bolt.visible ? 60 : 0
    smoke.forEach((m, i) => {
      const k = (t * 0.7 + i / 16) % 1
      m.visible = storm; m.position.set(a2.x + Math.cos(i * 2.4 + t * 3) * (1 + k * 2), a2.y + k * 3 - 0.5, a2.z + Math.sin(i * 2.4 + t * 3) * (1 + k))
      m.scale.setScalar(1 + k * 2); m.material.opacity = 0.6 * (1 - k)
    })
    beam.visible = false

    ray.visible = t > 11 && t < 13.8
    const reach = S(t, 11, 11.8)
    tmp.copy(mouth).sub(target)
    core.position.copy(target); core.quaternion.setFromUnitVectors(look.set(0, 1, 0), a2.copy(tmp).normalize())
    core.scale.set(1 + Math.sin(t * 30) * 0.2, tmp.length() * reach, 1 + Math.sin(t * 30) * 0.2)
    orbs.forEach((b, i) => {
      const k = (i / 36 + t * 1.4) % 1
      b.position.copy(target).lerp(mouth, k * reach)
      b.position.x += Math.cos(k * 20 + t * 12) * 0.6; b.position.y += Math.sin(k * 20 + t * 12) * 0.6
    })

    flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(t * 13 + i) * 0.25, 1))
    arrow.visible = t > 20.5
    arrow.position.set(-0.6, 1.1 + Math.abs(Math.sin(t * 4)) * 0.15, 2)

    const [from, to, p1, p2, l1, l2] = SHOTS.find((q) => c <= q[1]), k = S(c, from, to)
    // Jekning buyrug'i, ikkinchi olov va na'ra to'lqini
    if (c > 13.5 && c < 17) { jack.mouth.visible = true; jack.mouth.scale.y = 0.6 + Math.abs(Math.sin(c * 13)); jack.arms[0].shoulder.rotation.set(-1.6, 0, -0.3); jack.root.position.x += Math.sin(c * 40) * 0.02 }
    if (c > 16 && c < 19.6) {
      const reach = S(c, 16, 17.5) * 0.75, die = S(c, 18.7, 19.6)
      fire.visible = true; white.jaw.rotation.x = 0.65; target.set(-1.5, 1.6, 1)
      for (let i = 0; i < N; i++) {
        const k = reach * ((i / N + c * 1.6) % 1), spread = 0.2 + k
        o.position.copy(mouth).lerp(target, k)
        o.position.x += Math.sin(i * 12.9) * spread * 0.6; o.position.y += Math.cos(i * 7.3) * spread * 0.6; o.position.z += Math.sin(i * 4.1) * spread * 0.4
        o.scale.setScalar((1 + k * 2) * (1 - die)); o.updateMatrix(); fire.setMatrixAt(i, o.matrix)
      }
      fire.instanceMatrix.needsUpdate = true; fireLight.position.copy(mouth).lerp(target, reach); fireLight.intensity = 25 * (1 - die)
    }
    const roar = c > 18.5 && c < 21
    if (roar) little.jaw.rotation.x = 0.9
    root.worldToLocal(little.jaw.getWorldPosition(target))
    waves.forEach((w, i) => {
      const k = (c - 18.5 - i * 0.3) / 1.3
      w.visible = k > 0 && k < 1; w.position.copy(target).lerp(mouth, k); w.scale.setScalar(0.4 + k * 4.5); w.material.opacity = 0.8 * (1 - k); w.lookAt(camera.position)
    })
    // Jek tiz cho'kib yig'laydi
    if (c > 26) {
      const k2 = S(c, 26, 27)
      jack.root.position.set(2.6, -0.5 * k2, 0); jack.root.rotation.set(0.3 * k2, -0.35, 0)
      jack.arms.forEach((arm, i) => { arm.shoulder.rotation.set(-1.9 * k2, 0, (i ? -1 : 1) * 0.4); arm.elbow.rotation.x = -1.6 * k2 })
      jack.mouth.visible = true; jack.mouth.scale.y = 0.6 + Math.abs(Math.sin(c * 9)) * 0.5
    }
    court(c, c < 1.2 ? 'idle' : c < 11 ? 'shock' : c < 16 ? 'idle' : c < 21.5 ? 'fear' : c < 28.5 ? 'shock' : 'cheer')

    camera.position.set(...p1).lerp(tmp.set(...p2), k)
    const shake = t > 0.3 && t < 1.3 ? (1.3 - t) * 0.25 : t > 13.4 && t < 14.2 ? 0.12 : 0
    const boom = [1, 7, 9, 11, 18.6, 23.5].reduce((m, x) => Math.max(m, c >= x && c < x + 0.6 ? (x + 0.6 - c) * 0.3 : 0), 0)
    camera.position.x += Math.sin(c * 80) * boom + Math.sin(t * 90) * shake; camera.position.y += Math.cos(t * 77) * shake
    camera.position.add(BASE); look.set(...l1).lerp(tmp.set(...l2), k).add(BASE); camera.lookAt(look)
  }
  const a2 = new V(), b2 = new V()
  return {
    update,
    start: (now, cb, voice = true) => { voiceOn = voice; window.speechSynthesis?.getVoices(); t0 = now; spoken = -1; sub = ''; onSub = cb; root.visible = true },
    stop: () => { window.speechSynthesis?.cancel(); t0 = null; root.visible = false; main.root.visible = true },
    get on() { return t0 !== null },
  }
}
