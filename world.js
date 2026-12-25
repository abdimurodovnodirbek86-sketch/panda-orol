import * as THREE from 'three'

export const DOOR = [0, -6], TEA = [18, 14], PIER = [0, 34], ONSEN = [-18, -12], HOME_Y = 100

const paint = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function addZones({ scene, add, std, glow, ball, cyl, box, ground, lantern, gold, red, cloudTex }) {
  const wood = std(0x8a5434), stone = std(0x948b92, { flatShading: true })
  const colliders = [[0, -9, 2.7], [8, -5, 0.9], [15, -13, 1.2], [-2.2, 5, 0.3], [2.2, 1, 0.3], [-2.2, -4, 0.3], [2.2, -5, 0.3], [...ONSEN, 3.3]]
  add(box(1.1, 1.4, 0.1), std(0x3a1710), 0, 0.7, -6.68)

  // shaftoli tepaligi: zinapoya va osma fonuslar
  for (let i = 0; i < 14; i++) {
    const k = i / 13, x = 8.5 + k * 5, z = -8 - k * 3.8
    add(box(1.1, 0.2, 2), stone, x, ground(x, z), z).rotation.y = 0.65
  }
  for (let i = 0; i < 7; i++) lantern(scene, ground(15, -13) + 3.2).position.set(15 + Math.cos(i) * 2.4, ground(15, -13) + 3 + (i % 3) * 0.4, -13 + Math.sin(i) * 2.4)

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
  for (let z = 27; z <= 37; z += 0.6) add(box(2.2, 0.15, 0.55), wood, 0, 0.15, z)
  ;[28, 32, 36].forEach((z) => [-1, 1].forEach((x) => add(cyl(0.14, 0.14, 2.4), wood, x, -0.7, z)))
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
    flow.offset.y = t * 0.9
    steam.forEach((s, i) => { const k = (t * 0.25 + i / 24) % 1; s.position.set(ox + Math.sin(i * 5) * 2.2, 0.3 + k * 2.2, oz + Math.cos(i * 3) * 2); s.scale.setScalar(0.6 + k * 1.5) })
    splash.forEach((d, i) => { const k = (t * 1.6 + i / 30) % 1; d.position.set(ox + Math.sin(i * 9) * k * 1.8, 0.25 + Math.sin(k * 3.14) * 0.9, oz - 2.6 + k * Math.abs(Math.cos(i)) * 1.4) })
    fish.forEach((f, i) => {
      const a = t * 0.4 + i, lake = i < 9, r = lake ? 1.5 + (i % 4) * 0.7 : 33 + (i % 3)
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
  return { colliders, boat, update }
}
