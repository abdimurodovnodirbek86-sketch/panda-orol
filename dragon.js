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
// [boshi, oxiri, subtitr, pastki qator, diktor gapi]
const STORY = [
  [0.3, 6, 'At age 16, the sky chooses your magic dragon...', '', 'In this magic kingdom, at sixteen, the sky chooses your dragon.'],
  [6.3, 13, 'Jack got a GIANT White Dragon! “Your turn, loser!”', '', "Arrogant Jack got a giant white dragon. He laughed: You're a loser! Your turn!"],
  [13.3, 20, 'Lightning struck... and a tiny shadow dragon hid behind me.', '', 'Lightning struck... and a tiny shadow dragon hid behind me.'],
  [20.2, 26.4, 'Jack attacked with FIRE! I stood frozen in fear... 😱🔥', '', "Jack's giant beast unleashed a wave of fire... and I froze in fear!"],
  [26.7, 32, 'What happens next?! 🔥', 'Subscribe for Part 2! ❤️', 'To be continued... Subscribe to see what happens next!'],
]
// 30 soniyalik vaqtni sahna harakatlariga moslash
const KEYS = [[0, 0], [6, 3.5], [13, 7.5], [20, 11.5], [26.5, 15], [31, 18]]
const warp = (x) => {
  const i = Math.max(1, KEYS.findIndex((k) => x <= k[0])), [a, b] = [KEYS[i - 1], KEYS[i]]
  return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))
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

  let t0 = null, spoken = -1, sub = '', onSub = () => {}
  const mouth = new V(), target = new V(), tmp = new V(), look = new V()
  const update = (now) => {
    if (t0 === null) return
    const clock = Math.min(now - t0, 31), real = warp(clock), t = Math.min(real, 15) // 26.5 s: kadr qotadi
    STORY.forEach(([from, , , , text], i) => {
      if (i <= spoken || clock < from) return
      spoken = i
      if (!window.speechSynthesis) return
      const u = new SpeechSynthesisUtterance(text), voice = femaleVoice()
      if (voice) u.voice = voice
      u.lang = 'en-US'; u.volume = 1; u.pitch = 1.25; u.rate = 0.95; speechSynthesis.speak(u)
    })
    const s = STORY.find(([x, y]) => clock >= x && clock < y), text = s ? s[2] : ''
    if (text !== sub) { sub = text; onSub(s ? { a: s[2], b: s[3] } : null) }
    const talk = 0.3 + Math.abs(Math.sin(clock * 14))
    main.root.visible = false

    // yigitlar
    const walk = S(t, 7.6, 8.5), scared = S(t, 13.2, 13.8)
    hero.root.position.set(mix(-1.6, 0, walk), 0, mix(0, 0.8, walk) - 0.3 * scared); hero.root.rotation.set(0, mix(0.35, 0, walk) + 0.5 * S(t, 11.4, 12), 0)
    hero.pose(t, t > 7.6 && t < 8.5, null, 0)
    hero.mouth.visible = scared > 0 || (t > 8.6 && t < 10); hero.mouth.scale.y = 1.2
    hero.arms.forEach((arm, i) => { if (scared) { arm.shoulder.rotation.set(-1.9 * scared, 0, (i ? -1 : 1) * 0.45); arm.elbow.rotation.x = -1.5 * scared } })
    jack.root.position.set(1.8, 0, 0); jack.root.rotation.set(0, -0.4 - 0.4 * S(t, 11.4, 12), 0)
    jack.pose(t, false, null, 0)
    const laugh = (t > 4.3 && t < 7.5) || (t > 9.8 && t < 11.4)
    jack.root.position.y = laugh ? Math.abs(Math.sin(t * 11)) * 0.1 : 0
    jack.mouth.visible = laugh || (clock > 9.5 && clock < 12.5) || (t > 11.5 && t < 13); jack.mouth.scale.y = talk
    if (laugh) { jack.arms[0].shoulder.rotation.set(-0.3, 0, -1.45); jack.arms[0].elbow.rotation.x = -0.1 }
    if (t > 11.5) { jack.arms[0].shoulder.rotation.set(-1.6, 0, -0.2); jack.arms[0].elbow.rotation.x = 0 }

    // qoshlar: hayrat, qo'rquv, g'urur, g'azab
    brows(heroBrows, scared ? 0.35 : t > 3.6 && t < 10 ? 0.22 : 0.05, scared || t > 3.6 ? 0.11 : 0.09)
    brows(jackBrows, t > 11.3 ? -0.45 : -0.2, laugh ? 0.12 : 0.09)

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
    start: (now, cb) => { window.speechSynthesis?.getVoices(); t0 = now; spoken = -1; sub = ''; onSub = cb; root.visible = true },
    stop: () => { window.speechSynthesis?.cancel(); t0 = null; root.visible = false; main.root.visible = true },
    get on() { return t0 !== null },
  }
}
