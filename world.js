import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// silliq, notekis barg to'plami
const crownGeo = () => {
  const g = new THREE.SphereGeometry(1.6, 24, 18), p = g.attributes.position, v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.multiplyScalar(1 + Math.sin(v.x * 4) * Math.sin(v.y * 4.5) * Math.sin(v.z * 4) * 0.22)
    p.setXYZ(i, v.x, v.y * 0.82, v.z)
  }
  g.computeVertexNormals(); return g
}
// bambukning ingichka barglari
const leafGeo = () => mergeGeometries(Array.from({ length: 16 }, (_, i) =>
  new THREE.CircleGeometry(0.6, 8).scale(1, 0.16, 1).translate(0.55, 0, 0).rotateZ(-0.45).rotateY(i * 2.4).translate(0, -(i % 5) * 0.35, 0)))

export const DOOR = [0, -6], TEA = [18, 112], PIER = [0, 132], ONSEN = [-70, -55]
export const HILL = [70, -60], SWING = [-48, 52], FIRE = [42, 62], SKY = [12, 14]
export const HOUSES = [['tea', -75, 40], ['music', -62, 28], ['love', -55, 42]]
export const ZONES = [['Raqs sahnasi', 22, 16], ['Ibodatxona maydoni', 0, 6], ['Shaftoli tepaligi', 70, -53], ['Choyxona', -65, 50], ['Sharshara va buloq', -70, -44], ['Bambuk o‘rmoni', 60, 50], ['Bandargoh', 0, 118]], HOME_Y = 100

const paint = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function addZones({ curvedRoof, scene, add, std, glow, ball, cyl, box, ground, lantern, gold, red, cloudTex }) {
  const wood = std(0x8a5434), stone = std(0x948b92, { flatShading: true })
  const colliders = [[8, -5, 0.9], [...HILL, 1.8], [SWING[0] - 2.4, SWING[1], 0.25], [SWING[0] + 2.4, SWING[1], 0.25], [ONSEN[0], ONSEN[1] - 4.8, 3.2], [...FIRE, 0.8], [-2.2, 5, 0.3], [2.2, 1, 0.3], [-2.2, -4, 0.3], [2.2, -5, 0.3], [...ONSEN, 3.3]]
  const walls = [[0, -9, 2.4, 2.4], ...HOUSES.map(([, x, z]) => [x, z, 2.75, 2.35])]
  add(box(1.1, 1.4, 0.1), std(0x3a1710), 0, 0.7, -6.68)

  // shaftoli tepaligi: zinapoya va osma fonuslar
  const [hx, hz] = HILL, len = Math.hypot(hx, hz)
  for (let i = 0; i < 50; i++) {
    const d = 30 - i * 0.43, x = hx - (hx / len) * d, z = hz - (hz / len) * d
    add(box(3, 0.25, 0.6), stone, x, ground(x, z), z).rotation.y = Math.atan2(hx, hz)
  }
  for (let i = 0; i < 8; i++) {
    const x = hx + Math.cos(i * 0.785) * 5, z = hz + Math.sin(i * 0.785) * 5, y = ground(x, z)
    add(cyl(0.08, 0.1, 2.6, 6), wood, x, y + 1.3, z); lantern(scene, 0).position.set(x, y + 3, z); colliders.push([x, z, 0.15])
  }

  // yo'laklar
  const ends = [[70, -53], [-65, 48], [-70, -44], [60, 50], [0, 123]]
  const path = new THREE.InstancedMesh(cyl(0.7, 0.8, 0.14, 7), stone, 400), o = new THREE.Object3D()
  let n = 0
  for (const [ex, ez] of ends) for (let d = 14; d < Math.hypot(ex, ez) && n < 400; d += 1.5) {
    const k = d / Math.hypot(ex, ez), x = ex * k, z = ez * k
    o.position.set(x, ground(x, z) + 0.05, z); o.rotation.y = d; o.updateMatrix(); path.setMatrixAt(n++, o.matrix)
  }
  path.count = n; path.receiveShadow = true; scene.add(path)

  // sinchli, qayrilgan tomli, ayvonli uylar
  const timber = std(0x5a2a1c)
  for (const [kind, x, z] of HOUSES) {
    const y = ground(x, z), wallMat = std(kind === 'love' ? 0xf6c9d2 : kind === 'tea' ? 0xf0dfb8 : 0xd9e2ee)
    add(box(6.2, 0.8, 5.4), stone, x, y - 0.3, z)
    add(box(5.3, 3, 4.5), wallMat, x, y + 1.6, z)
    for (const dx of [-2.7, -0.85, 0.85, 2.7]) add(box(0.2, 3.1, 0.2), timber, x + dx, y + 1.6, z + 2.28)
    for (const dx of [-2.7, 2.7]) add(box(0.2, 3.1, 0.2), timber, x + dx, y + 1.6, z - 2.28)
    for (const h of [0.2, 3.05]) add(box(5.6, 0.18, 4.75), timber, x, y + h, z)
    add(box(1.4, 2.3, 0.12), red, x, y + 1.2, z + 2.3); add(ball(0.09, 8), gold, x + 0.4, y + 1.2, z + 2.4)
    for (const dx of [-1.8, 1.8]) {
      add(box(1.2, 1.1, 0.08), glow(0xffc25a, 1.5), x + dx, y + 1.7, z + 2.28)
      for (const k of [-0.3, 0, 0.3]) add(box(0.06, 1.1, 0.06), timber, x + dx + k, y + 1.7, z + 2.35)
      add(box(1.3, 0.06, 0.06), timber, x + dx, y + 1.7, z + 2.36)
    }
    add(box(6, 0.2, 1.4), wood, x, y + 0.08, z + 2.9)
    for (const dx of [-2.6, 2.6]) {
      add(cyl(0.13, 0.15, 3.2, 10), red, x + dx, y + 1.6, z + 3.4); colliders.push([x + dx, z + 3.4, 0.2])
      lantern(scene, 0).position.set(x + dx * 0.72, y + 2.6, z + 3.4)
    }
    curvedRoof(x, y + 3.1, z, 4.1)
    add(box(2.6, 1.2, 2.4), wallMat, x, y + 4.5, z)
    add(box(1, 0.5, 0.08), glow(0xffc25a, 1.5), x, y + 4.6, z + 1.23)
    curvedRoof(x, y + 5, z, 2.4)
  }

  // orol bo'ylab daraxtlar
  const N = 320, trunks = new THREE.InstancedMesh(cyl(0.25, 0.4, 3, 6), timber, N)
  const crowns = new THREE.InstancedMesh(crownGeo(), std(0xffffff), N * 3)
  const t3 = new THREE.Object3D(), tint = new THREE.Color()
  const busy = [[22, 16, 17], [0, 0, 24], [...HILL, 34], [-64, 40, 22], [...ONSEN, 14], [60, 50, 26], [0, 116, 24]]
  const ends2 = [[70, -53], [-65, 48], [-70, -44], [60, 50], [0, 123]]
  for (let i = 0; i < N; i++) {
    let x, z
    do { const a = Math.random() * 6.29, r = Math.sqrt(Math.random()) * 117; x = Math.cos(a) * r; z = Math.sin(a) * r }
    while (busy.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || ends2.some(([a, b]) => { const k = Math.max(0, Math.min(1, (x * a + z * b) / (a * a + b * b))); return Math.hypot(x - a * k, z - b * k) < 4 }))
    const y = ground(x, z)
    t3.scale.setScalar(1); t3.position.set(x, y + 1.3, z); t3.updateMatrix(); trunks.setMatrixAt(i, t3.matrix)
    ;[[0, 3.4, 1], [-1, 2.8, 0.7], [1, 3, 0.75]].forEach(([dx, dy, k], j) => {
      t3.scale.setScalar(k); t3.position.set(x + dx, y + dy, z); t3.updateMatrix(); crowns.setMatrixAt(i * 3 + j, t3.matrix)
      crowns.setColorAt(i * 3 + j, tint.set([0x3f8a45, 0x6cab3f, 0xff9cc0, 0x2f7350][i % 4]))
    })
    colliders.push([x, z, 0.4])
  }
  trunks.castShadow = crowns.castShadow = true
  scene.add(trunks, crowns)

  // bambuk o'rmoni va porlovchi gullar
  const canes = new THREE.InstancedMesh(cyl(0.12, 0.16, 8, 6), std(0x6da843), 500)
  const tops = new THREE.InstancedMesh(leafGeo(), std(0x86c455, { side: 2 }), 500)
  const blooms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.12, 0), glow(0x7fe8ff, 2), 300)
  for (let i = 0; i < 500; i++) {
    let x, z
    do { x = 60 + Math.random() * 44 - 22; z = 50 + Math.random() * 44 - 22 } while (Math.hypot(x - 60, z - 50) < 4 || Math.hypot(x - FIRE[0], z - FIRE[1]) < 5 || Math.abs(x * 5 - z * 6) < 25)
    colliders.push([x, z, 0.16]); o.rotation.set(0, i, 0); o.position.set(x, ground(x, z) + 4, z); o.updateMatrix(); canes.setMatrixAt(i, o.matrix)
    o.position.y += 4; o.updateMatrix(); tops.setMatrixAt(i, o.matrix)
    if (i < 300) { o.position.set(x + 0.8, ground(x, z) + 0.3, z + 0.6); o.updateMatrix(); blooms.setMatrixAt(i, o.matrix) }
  }
  scene.add(canes, tops, blooms)

  // arg'imchoq, gulxan, fonus maydonchasi
  const [sx, sz] = SWING, sy = ground(sx, sz)
  ;[-2.4, 2.4].forEach((d) => add(cyl(0.15, 0.18, 4.6), wood, sx + d, sy + 2.1, sz))
  add(box(5.2, 0.25, 0.25), wood, sx, sy + 4.2, sz)
  const swing = new THREE.Group(); swing.position.set(sx, sy + 4.2, sz); scene.add(swing)
  add(box(3.5, 0.12, 0.8), wood, 0, -3.3, 0, swing)
  ;[-1.7, 1.7].forEach((d) => add(cyl(0.03, 0.03, 3.3, 5), gold, d, -1.65, 0, swing))
  const [fx, fz] = FIRE, fy = ground(fx, fz)
  for (let i = 0; i < 5; i++) add(cyl(0.12, 0.12, 1.3), wood, fx, fy + 0.15, fz).rotation.set(0, i * 1.26, Math.PI / 2)
  const flames = [0, 1, 2].map((i) => add(new THREE.ConeGeometry(0.35 - i * 0.08, 1.1, 8), glow([0xff5a1f, 0xff9d2e, 0xffe27a][i], 2), fx, fy + 0.7, fz))
  add(cyl(2.2, 2.4, 0.2, 8), stone, SKY[0], ground(...SKY), SKY[1])

  // sharshara va issiq buloq
  const [ox, oz] = ONSEN
  for (let i = 0; i < 16; i++) add(new THREE.DodecahedronGeometry(1.8, 0), stone, ox + (i % 4) * 1.6 - 2.4, Math.floor(i / 4) * 1.7, oz - 4.6 - (i % 3) * 0.4)
  const flow = paint(64, 128, (g) => {
    g.fillStyle = '#8fdcef'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#fff'
    for (let i = 0; i < 60; i++) g.fillRect((i * 37) % 64, (i * 53) % 128, 2, 18)
  })
  flow.wrapS = flow.wrapT = THREE.RepeatWrapping
  add(new THREE.PlaneGeometry(2.2, 6), new THREE.MeshBasicMaterial({ map: flow, transparent: true, opacity: 0.85 }), ox, 2.8, oz - 2.8)
  add(new THREE.CircleGeometry(3, 32).rotateX(-Math.PI / 2), std(0x57c4c4, { roughness: 0.1, transparent: true, opacity: 0.85 }), ox, 0.2, oz)
  for (let i = 0; i < 18; i++) add(new THREE.DodecahedronGeometry(0.5, 0), stone, ox + Math.cos(i / 2.9) * 3.1, 0.1, oz + Math.sin(i / 2.9) * 3.1)
  const mist = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.3, depthWrite: false })
  const steam = Array.from({ length: 24 }, (_, i) => { const s = new THREE.Sprite(mist); s.scale.setScalar(1.4); scene.add(s); return s })
  const drop = ball(0.05, 6), white = glow(0xdff8ff, 1.2)
  const splash = Array.from({ length: 30 }, () => add(drop, white, ox, 0, oz - 2.6))

  // choy ayvonchasi
  const [tx, tz] = TEA, ty = ground(tx, tz)
  add(cyl(3.4, 3.6, 0.2, 8), wood, tx, ty, tz)
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, x = tx + Math.cos(a) * 2.8, z = tz + Math.sin(a) * 2.8
    add(cyl(0.14, 0.14, 3), red, x, ty + 1.5, z); colliders.push([x, z, 0.35])
  }
  add(new THREE.ConeGeometry(4.2, 1.5, 8), std(0x256a60, { flatShading: true }), tx, ty + 3.6, tz)
  add(ball(0.25), gold, tx, ty + 4.5, tz)
  const teaSet = (x, y, z) => {
    add(cyl(0.9, 0.9, 0.12, 20), wood, x, y + 0.45, z); add(cyl(0.2, 0.3, 0.4), wood, x, y + 0.2, z)
    add(ball(0.22), std(0x2f7f8f, { roughness: 0.2 }), x, y + 0.7, z)
    ;[-0.5, 0.5].forEach((d) => add(cyl(0.11, 0.07, 0.14), std(0xfff4e0), x + d, y + 0.58, z))
  }
  teaSet(tx, ty, tz); colliders.push([tx, tz, 1])

  // pristan va qayiq
  for (let z = 124; z <= 136; z += 0.6) add(box(2.2, 0.15, 0.55), wood, 0, 0.15, z)
  ;[125, 130, 135].forEach((z) => [-1, 1].forEach((x) => add(cyl(0.14, 0.14, 2.4), wood, x, -0.7, z)))
  const boat = new THREE.Group(); boat.position.set(2.4, -1, PIER[1] + 1); scene.add(boat)
  add(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(0x9b6338, { side: 2 }), 0, 0.5, 0, boat).scale.set(1, 0.7, 2.1)
  add(new THREE.TorusGeometry(1, 0.09, 8, 32), gold, 0, 0.5, 0, boat).rotation.x = Math.PI / 2
  boat.children[1].scale.set(1, 2.1, 1)

  // uy ichi
  const home = new THREE.Group(); home.position.y = HOME_Y; scene.add(home)
  const put = (geo, mat, x, y, z) => add(geo, mat, x, y, z, home)
  for (let i = 0; i < 12; i++) put(box(2.95, 0.2, 3.3), std(i % 2 ? 0xc9b475 : 0xb9a465), -4.5 + (i % 4) * 3, -0.1, -3.33 + Math.floor(i / 4) * 3.33)
  const wall = std(0xf3e2c4)
  put(box(12, 5, 0.2), wall, 0, 2.5, -5); put(box(0.2, 5, 10), wall, -6, 2.5, 0); put(box(0.2, 5, 10), wall, 6, 2.5, 0)
  for (let x = -6; x <= 6; x += 2) put(cyl(0.12, 0.12, 5), std(0x9a8f45), x, 2.5, -4.85)
  const view = paint(256, 160, (g) => {
    g.fillStyle = '#f7a5a8'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#20848c'; g.fillRect(0, 90, 256, 70)
    g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(170, 80, 22, 0, 7); g.fill(); g.fillStyle = '#ff8fb8'
    for (let i = 0; i < 90; i++) { g.beginPath(); g.arc((i * 29) % 90, (i * 17) % 70, 8, 0, 7); g.fill() }
  })
  put(box(3.6, 2.4, 0.1), red, 0, 2.6, -4.82)
  put(new THREE.PlaneGeometry(3.3, 2.1), new THREE.MeshBasicMaterial({ map: view }), 0, 2.6, -4.75)
  const scroll = paint(128, 256, (g) => {
    g.fillStyle = '#f8ecd0'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#8a1f18'; g.fillRect(0, 0, 128, 14); g.fillRect(0, 242, 128, 14)
    g.fillStyle = '#2a2230'; g.beginPath(); g.moveTo(10, 180); g.lineTo(55, 70); g.lineTo(80, 130); g.lineTo(100, 100); g.lineTo(122, 180); g.fill()
    g.font = '30px serif'; g.textAlign = 'center'; g.fillText('Sevgi', 64, 222)
  })
  ;[-3.6, 3.6].forEach((x) => put(new THREE.PlaneGeometry(1.3, 2.6), std(0xffffff, { map: scroll }), x, 2.6, -4.7))
  teaSet(0, HOME_Y, 0)
  ;[[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]].forEach(([x, z]) => put(cyl(0.55, 0.6, 0.2, 16), red, x, 0.1, z))
  put(box(2.6, 0.4, 3.4), wood, -4.4, 0.2, -2.8); put(box(2.4, 0.25, 3), std(0xd9607f), -4.4, 0.5, -2.6); put(box(1.6, 0.3, 0.7), std(0xfff4e0), -4.4, 0.7, -4)
  ;[[5.3, -4.3], [-5.3, 3.8]].forEach(([x, z]) => { put(cyl(0.1, 0.2, 1.2), wood, x, 0.6, z); put(ball(0.14), glow(0xffc25a, 4), x, 1.35, z) })
  const lamp = new THREE.PointLight(0xffb060, 25, 18); lamp.position.set(0, 4, 0); home.add(lamp)
  put(box(2, 0.06, 0.8), red, 0, 0.04, 4.4)

  // har bir uyning o'z jihozi
  const decor = {}
  for (const k of ['temple', 'tea', 'music', 'love']) { decor[k] = new THREE.Group(); home.add(decor[k]) }
  const item = (k, geo, color, x, y, z) => add(geo, std(color), x, y, z, decor[k])
  for (const x of [-4.8, 4.8]) { item('temple', box(2, 0.2, 6), 0x8a5434, x, 3.4, -1.5); for (let z = -4; z <= 1; z += 1) item('temple', cyl(0.06, 0.06, 0.8), 0xa8231c, x - Math.sign(x), 3.9, z) }
  for (let i = 0; i < 12; i++) item('tea', ball(0.28), [0x2f7f8f, 0xa8231c, 0xead6b0][i % 3], 5.4, 1 + Math.floor(i / 4), -3 + (i % 4) * 0.9)
  item('music', box(2.6, 0.3, 0.8), 0x5a2d1c, 3.6, 0.5, -2.5)
  for (let i = 0; i < 6; i++) item('music', box(2.4, 0.02, 0.02), 0xffe9a0, 3.6, 0.68, -2.8 + i * 0.12)
  item('music', cyl(0.7, 0.7, 0.9, 20), 0xa8231c, -3.8, 0.45, 2)
  for (let i = 0; i < 9; i++) item('love', ball(0.35), i % 2 ? 0xff6fa5 : 0xffb7d0, 3 + (i % 3) * 0.7, 3 + Math.floor(i / 3) * 0.5, -4.4)
  const setRoom = (k) => Object.entries(decor).forEach(([n, g]) => (g.visible = n === k))

  // koi baliqlari va kapalaklar
  const fish = Array.from({ length: 14 }, (_, i) => {
    const g = new THREE.Group(); scene.add(g)
    const m = std([0xff7a1f, 0xffffff, 0xe33b2e][i % 3])
    add(ball(0.18, 10), m, 0, 0, 0, g).scale.set(0.7, 0.5, 2)
    add(new THREE.ConeGeometry(0.16, 0.3, 4), m, 0, 0, -0.45, g).rotation.x = Math.PI / 2
    return g
  })
  const wingGeo = new THREE.CircleGeometry(0.16, 8).translate(0.15, 0, 0).rotateX(-Math.PI / 2)
  const butterflies = Array.from({ length: 24 }, (_, i) => {
    const g = new THREE.Group(); scene.add(g)
    const m = glow([0xffd23f, 0x5ad1ff, 0xff6fcf][i % 3], 1.2); m.side = 2
    const w = [1, -1].map((d) => { const k = add(wingGeo, m, 0, 0, 0, g); k.scale.x = d; return k })
    return { g, w, x: Math.sin(i * 7) * 22, z: Math.cos(i * 11) * 22 }
  })

  const update = (t, dt) => {
    flames.forEach((f, i) => f.scale.set(1, 1 + Math.sin(t * 11 + i * 2) * 0.25, 1))
    flow.offset.y = t * 0.9
    steam.forEach((s, i) => { const k = (t * 0.25 + i / 24) % 1; s.position.set(ox + Math.sin(i * 5) * 2.2, 0.3 + k * 2.2, oz + Math.cos(i * 3) * 2); s.scale.setScalar(0.6 + k * 1.5) })
    splash.forEach((d, i) => { const k = (t * 1.6 + i / 30) % 1; d.position.set(ox + Math.sin(i * 9) * k * 1.8, 0.25 + Math.sin(k * 3.14) * 0.9, oz - 2.6 + k * Math.abs(Math.cos(i)) * 1.4) })
    fish.forEach((f, i) => {
      const a = t * 0.4 + i, lake = i < 9, r = lake ? 1.5 + (i % 4) * 0.7 : 133 + (i % 3)
      f.position.set((lake ? -7 : 0) + Math.cos(a / (lake ? 1 : 8)) * r, lake ? -0.16 : -1.12, (lake ? 5 : 0) + Math.sin(a / (lake ? 1 : 8)) * r)
      f.rotation.y = -a / (lake ? 1 : 8) + Math.sin(t * 6 + i) * 0.15
    })
    butterflies.forEach((b, i) => {
      const x = b.x + Math.sin(t * 0.6 + i) * 2, z = b.z + Math.cos(t * 0.5 + i) * 2
      b.g.position.set(x, ground(x, z) + 1 + Math.sin(t * 2 + i) * 0.4, z)
      b.g.rotation.y = t * 0.5 + i
      b.w.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * Math.sin(t * 14 + i) * 1))
    })
  }
  return { walls, colliders, boat, swing, setRoom, update }
}
