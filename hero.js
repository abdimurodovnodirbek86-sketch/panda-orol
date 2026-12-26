import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const faceTexture = (young) => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512
  const g = cv.getContext('2d'); g.scale(2, 2)
  const oval = (x, y, rx, ry, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() }
  const curve = (pts, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(...pts.slice(2)); g.stroke() }
  g.fillStyle = '#e8b58c'; g.fillRect(0, 0, 512, 256)
  if (!young) {
  g.fillStyle = '#6a4128'; g.beginPath(); g.moveTo(188, 150); g.quadraticCurveTo(196, 262, 256, 262); g.quadraticCurveTo(316, 262, 324, 150)
  g.quadraticCurveTo(306, 205, 286, 188); g.quadraticCurveTo(256, 170, 226, 188); g.quadraticCurveTo(206, 205, 188, 150); g.fill()
  oval(256, 197, 25, 15, '#e8b58c')
  }
  for (const d of [-1, 1]) {
    const x = 256 + d * 36
    oval(x, 112, 17, 11, '#fff'); oval(x, 112, 9, 10, '#6fa8c9'); oval(x, 112, 4, 5, '#14100e'); oval(x + 3, 108, 2.5, 2.5, '#fff')
    curve([x - 17, 103, x, 94, x + 17, 103], '#3a2418', 4)
    curve([x - d * 18, 91, x, 80, x + d * 20, 89], '#4a2c1a', 9)
    if (!young) curve([256, 167, 256 + d * 22, 162, 256 + d * 44, 184], '#54311c', 11)
  }
  curve([256, 118, 244, 148, 260, 152], '#c48a66', 5)
  curve([239, 193, 256, 205, 273, 193], '#7a2f28', 5)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}

export function createHero({ scene, add, std, glow, young = false, look = {} }) {
  const root = new THREE.Group(), body = new THREE.Group(), upper = new THREE.Group()
  root.add(body); scene.add(root); upper.position.y = 1.05; body.add(upper)
  const suit = std(look.suit ?? 0x15151a, { roughness: 0.55 }), lapel = std(look.lapel ?? 0x2b2b33, { roughness: 0.35 }), shirt = std(0xffffff)
  const skin = std(0xe8b58c), hair = std(look.hair ?? 0x3b2215, { roughness: 0.9 }), shoe = std(0x07070a, { roughness: 0.15, metalness: 0.4 })
  const block = (w, h, d, mat, x, y, z, parent) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.18), mat, x, y, z, parent)
  const joint = (parent, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
  const flat = (pts, mat, z) => add(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))), mat, 0, 0, z, upper)

  // pidjak, ko'ylak, yoqa va tugmalar
  block(0.9, 0.92, 0.46, suit, 0, 0.45, 0, upper)
  flat([[-0.21, 0.89], [0, 0.36], [0.21, 0.89]], shirt, 0.233)
  flat([[-0.08, 0.89], [0, 0.74], [0.08, 0.89]], skin, 0.236)
  for (const d of [-1, 1]) {
    flat(d < 0 ? [[-0.3, 0.89], [0, 0.34], [-0.21, 0.89]] : [[0.21, 0.89], [0, 0.34], [0.3, 0.89]], lapel, 0.238)
    flat(d < 0 ? [[-0.17, 0.9], [-0.14, 0.73], [-0.06, 0.82]] : [[0.06, 0.82], [0.14, 0.73], [0.17, 0.9]], shirt, 0.242)
  }
  for (const y of [0.25, 0.11]) add(new THREE.SphereGeometry(0.035, 10, 10), std(0x777784, { metalness: 0.8, roughness: 0.3 }), 0, y, 0.24, upper)

  // silindr bosh va kalta soch
  const head = joint(upper, 0, 1.23)
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 48, 1, true, -Math.PI), std(0xffffff, { map: faceTexture(young) }), 0, 0, 0, head)
  add(new THREE.CylinderGeometry(0.34, 0.3, 0.05, 48), skin, 0, -0.3, 0, head)
  add(new THREE.CylinderGeometry(0.3, 0.36, 0.17, 32), hair, 0, 0.33, 0, head)
  add(new THREE.CylinderGeometry(0.355, 0.355, 0.3, 32, 1, true, Math.PI * 0.6, Math.PI * 0.8), hair, 0, 0.14, 0, head)
  for (let i = 0; i < 5; i++) block(0.13, 0.11, 0.2, hair, -0.2 + i * 0.1, 0.34 + (i % 2) * 0.02, 0.22, head).rotation.set(-0.3, 0, -0.15)

  const glasses = joint(head, 0, 0.04)
  const lens = std(0x020204, { roughness: 0.05, metalness: 0.9 })
  for (const d of [-1, 1]) { block(0.19, 0.11, 0.04, lens, d * 0.125, 0, 0.36, glasses); block(0.03, 0.025, 0.3, lens, d * 0.33, 0.02, 0.18, glasses).rotation.y = d * 0.35 }
  block(0.08, 0.025, 0.03, lens, 0, 0.03, 0.37, glasses); glasses.visible = false
  const mouth = add(new THREE.CircleGeometry(0.075, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0x5a0f14 }), 0, -0.135, 0.343, head)

  // yelka, tirsak, son
  const arms = [-1, 1].map((d) => {
    const shoulder = joint(upper, d * 0.6, 0.8)
    block(0.27, 0.46, 0.3, suit, 0, -0.16, 0, shoulder)
    const elbow = joint(shoulder, 0, -0.38)
    block(0.26, 0.38, 0.28, suit, 0, -0.17, 0, elbow); block(0.27, 0.06, 0.29, shirt, 0, -0.37, 0, elbow)
    const wrist = joint(elbow, 0, -0.4); block(0.2, 0.19, 0.2, skin, 0, -0.08, 0, wrist)
    return { shoulder, elbow, wrist }
  })
  // chanoq, tizza, tufli
  const legs = [-1, 1].map((d) => {
    const hip = joint(body, d * 0.23, 1.05)
    block(0.39, 0.54, 0.4, suit, 0, -0.25, 0, hip)
    const knee = joint(hip, 0, -0.5)
    block(0.37, 0.5, 0.38, suit, 0, -0.22, 0, knee); block(0.41, 0.17, 0.56, shoe, 0, -0.47, 0.08, knee)
    return { hip, knee }
  })

  const pose = (t, moving, act, k, b = 0) => {
    const s = Math.sin(t * 8)
    body.position.set(0, moving ? Math.abs(s) * 0.08 : 0, 0); body.rotation.set(0, 0, 0); upper.rotation.set(Math.sin(t * 2.2) * 0.012, 0, 0); head.rotation.set(0, 0, 0)
    glasses.visible = act === 'dance' || !!root.userData.cool
    const fly = root.userData.fly || 0
    glasses.position.set(fly * 1.5, 0.04 + fly * 1.2, fly * 2.5); glasses.rotation.z = fly * 6
    mouth.visible = glasses.visible; mouth.scale.y = 0.6 + Math.abs(Math.sin(b * Math.PI)) * 0.8
    const arm = (i, x, z = 0, e = -0.15) => { const a = arms[i], d = i ? 1 : -1; a.shoulder.rotation.set(x, 0, d * z); a.elbow.rotation.x = e }
    const leg = (i, x, n = 0, z = 0) => { legs[i].hip.rotation.set(x, 0, (i ? 1 : -1) * z); legs[i].knee.rotation.x = n }
    for (let i = 0; i < 2; i++) {
      const w = moving ? (i ? -s : s) : 0
      arm(i, w * 0.6, 0.06, moving ? -0.5 : -0.15); leg(i, -w * 0.7, Math.max(0, w) * 0.9)
    }
    if (act === 'jump' && k < 1.1) {
      const q = Math.sin((k / 1.1) * Math.PI)
      body.position.y = q * 1.8; upper.rotation.x = -q * 0.3
      leg(1, -q * 1.6); leg(0, q * 0.3, q * 1.7); arm(0, -q, 1.1, -q); arm(1, q * 0.7, 1.1, -q)
    }
    if (act === 'fly') { arm(0, 0, 2.8); arm(1, 0, 2.8); leg(0, 0.2, 0.2, 0.3); leg(1, -0.2, 0.2, 0.3) }
    if (act === 'point') {
      body.position.y = -0.5; leg(0, -1.45, 1.45); leg(1, 0, 1.5)
      arm(0, -0.2, 0.15, -0.3); arm(1, -0.75 - Math.sin(t * 5) * 0.12, 0.2, -0.1); head.rotation.z = 0.1
      mouth.visible = true; mouth.scale.y = 1
    }
    if (act === 'stance') {
      body.position.y = -0.16; body.rotation.y = 0.35
      leg(0, -0.5, 0.8, 0.4); leg(1, -0.2, 0.6, 0.4); arm(0, -0.3, 2.3, -0.8); arm(1, -1.4, -0.1, -0.2)
    }
    if (act === 'bow') {
      const q = Math.sin(Math.min(k / 1.8, 1) * Math.PI)
      upper.rotation.x = q * 0.7; arm(0, -q * 0.9, -q * 0.25, -q * 1.2); arm(1, -q * 0.9, -q * 0.25, -q * 1.2)
    }
    if (act === 'meditate') {
      body.position.y = -0.84 + Math.sin(t * 2) * 0.02
      for (let i = 0; i < 2; i++) { leg(i, -1.45, 2.3, 0.7); arm(i, -0.5, 0.15, -0.9) }
    }
    if (act === 'sit') {
      body.position.y = -0.84
      leg(0, -1.5, 0.2); leg(1, -1.5, 0.2); arm(0, -0.4, 0.1, -0.8); arm(1, -0.6, 0, -1.2 - Math.max(0, Math.sin(t * 2)) * 0.8)
    }
    if (act === 'dance') {
      // "Bambuk to'lqini": to'lqin, mushtlar, aylanish
      const bounce = Math.abs(Math.sin(b * Math.PI)), part = Math.floor(b / 8) % 3, sway = Math.sin((b * Math.PI) / 2), side = Math.floor(b) % 2
      body.position.y = bounce * 0.15 - 0.12; head.rotation.x = bounce * 0.18
      for (let i = 0; i < 2; i++) leg(i, -0.3, 0.55, 0.2)
      if (part === 0) {
        body.position.x = sway * 0.22; upper.rotation.z = -sway * 0.2
        for (let i = 0; i < 2; i++) { const w = Math.sin(b * Math.PI + i * Math.PI); arm(i, 0, 1.5 + w * 0.5, -0.5 - w * 0.5) }
      } else if (part === 1) {
        upper.rotation.y = sway * 0.45
        arm(side, -2.6, 0.3, -0.3); arm(1 - side, -0.5, 0.3, -1.7); leg(side, -0.3 - bounce * 0.7, 0.55 + bounce * 0.8, 0.2)
      } else {
        body.rotation.y = ((b % 8) / 8) * Math.PI * 2
        arm(0, 0, 1.5, -0.2); arm(1, 0, 1.5, -0.2)
      }
    }
  }
  return { root, pose, arms, mouth, glasses, head }
}
