import * as THREE from 'three'

const V = THREE.Vector3, C = new V(0, 0, -1)
const S = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp
// [boshi, oxiri, kamera1, kamera2, nishon1, nishon2]
const SHOTS = [
  [0, 1.1, [0.5, 2, 8], [0, 1.8, 6.8], [-0.3, 1.1, 0], [-0.5, 1.1, 0]],
  [1.1, 2.2, [0, 1.8, 6.8], [0, 1.4, 3], [-0.3, 1.1, 0], [0, 1.1, 0]],
  [2.2, 5.5, [0, 1.4, 3], [0.6, 2, 4.8], [0, 1.1, 0], [0, 1.1, 0]],
  [5.5, 9.5, [-2, 0.7, -4.5], [-1.2, 1.8, 7], [0.5, 1.8, 2], [0.5, 1.7, 0]],
  [9.5, 12.5, [-1.2, 1.8, 6.6], [0, 1.7, 5.4], [0.4, 1.5, 0], [0.3, 1.4, 0]],
  [12.5, 15, [0.4, 2, 7.2], [0.4, 1.8, 6.2], [0.4, 1.7, 0], [0.4, 1.6, 0]],
]
const SUBS = [[0, 1.8, '“Look! I practiced for you!”'], [2.2, 5.5, 'They pushed him down because he was different...', '“Why does being small mean I don’t matter...?”'],
  [6, 9.5, 'True strength comes from the heart ❤️'], [10.6, 12.5, '“I won’t give up!”'], [12.5, 15.1, 'Part 2: He surprises EVERYONE! 🔥', 'Subscribe ❤️']]

export function createEpisode({ scene, camera, hero, kid, beat }) {
  const root = new THREE.Group(); root.position.copy(C); root.visible = false; scene.add(root)
  const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
  const glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })
  const add = (geo, mat, x = 0, y = 0, z = 0, p = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m }
  const ball = (r) => new THREE.SphereGeometry(r, 14, 12)
  const group = (p = root) => { const g = new THREE.Group(); p.add(g); return g }
  const o = new THREE.Object3D()

  // yomg'ir va halqachalar
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.4, 0.012), new THREE.MeshBasicMaterial({ color: 0xaac8ff, transparent: true, opacity: 0.55 }), 600)
  const rings = new THREE.InstancedMesh(new THREE.RingGeometry(0.8, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xbcd4ff, transparent: true, opacity: 0.45 }), 70)
  const drops = Array.from({ length: 600 }, () => [Math.random() * 16 - 8, Math.random() * 7, Math.random() * 16 - 8, 7 + Math.random() * 3])
  rain.frustumCulled = rings.frustumCulled = false; root.add(rain, rings)

  // soyabon: tutqich qo'ldan boshlanadi
  const gold = std(0xf2b830, { metalness: 0.7, roughness: 0.3 })
  const pole = add(new THREE.CylinderGeometry(0.035, 0.035, 1, 8).translate(0, 0.5, 0), gold)
  const canopy = group()
  add(new THREE.ConeGeometry(1.55, 0.55, 12, 1, true), std(0xc4142c, { side: 2 }), 0, 0, 0, canopy)
  add(new THREE.TorusGeometry(1.55, 0.035, 8, 12), gold, 0, -0.275, 0, canopy).rotation.x = Math.PI / 2
  add(ball(0.09), gold, 0, 0.33, 0, canopy)

  // ko'z yoshlari, yirtilgan qog'oz toj, sovg'a ko'zoynak
  const tearMat = std(0x9fe0ff, { emissive: 0x3c8fcc, roughness: 0.1 })
  const tears = Array.from({ length: 8 }, () => add(ball(0.035), tearMat))
  const crown = group()
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16, 1, true, 0, 5.4), std(0xe8c04a, { side: 2 }), 0, 0, 0, crown)
  for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.06, 0.14, 4), gold, Math.sin(i * 1.3) * 0.22, 0.12, Math.cos(i * 1.3) * 0.22, crown)
  const shades = group(), lens = std(0x050508, { metalness: 0.9, roughness: 0.05 })
  for (const x of [-0.13, 0.13]) add(new THREE.BoxGeometry(0.2, 0.11, 0.04), lens, x, 0, 0, shades)
  add(new THREE.BoxGeometry(0.08, 0.025, 0.03), lens, 0, 0.03, 0, shades)

  // masxara qilgan uch hayvoncha
  const mockers = [[0xf4e6ee, 0.6], [0xe8722c, 0.32], [0x8a5a38, 0.14]].map(([color, ear], i) => {
    const g = group(), m = std(color)
    add(ball(0.34), m, 0, 0.45, 0, g).scale.y = 1.2
    add(ball(0.28), m, 0, 1.02, 0, g)
    for (const d of [-1, 1]) { add(ball(0.1), m, d * 0.18, 1.3 + ear * 0.25, 0, g).scale.y = 1 + ear * 4; add(ball(0.035), glow(0x111111), d * 0.1, 1.08, 0.26, g) }
    add(new THREE.CircleGeometry(0.09, 16, Math.PI, Math.PI), glow(0x501018), 0, 0.96, 0.282, g)
    const arm = add(new THREE.CapsuleGeometry(0.07, 0.3, 3, 8).translate(0, 0.2, 0), m, 0.3, 0.6, 0, g)
    return { g, arm, x: -2.8 - i * 0.55, z: -2.4 - i * 0.9 + (i === 2 ? 1.2 : 0) }
  })

  // yurakcha va strelka
  const heart = group(), pink = glow(0xff5c8a, 1)
  for (const x of [-0.15, 0.15]) add(ball(0.2), pink, x, 0.07, 0, heart)
  add(new THREE.ConeGeometry(0.33, 0.4, 20), pink, 0, -0.17, 0, heart).rotation.x = Math.PI
  const arrow = group()
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 10), glow(0xffd23f, 1.6), 0, 0.2, 0, arrow)
  add(new THREE.ConeGeometry(0.17, 0.25, 14), glow(0xffd23f, 1.6), 0, -0.1, 0, arrow).rotation.x = Math.PI

  const cold = new THREE.PointLight(0x5b7cff, 0, 14), warm = new THREE.PointLight(0xffb45a, 0, 9)
  cold.position.set(-3, 4, 3); warm.position.set(-0.5, 2.8, 0.6); root.add(cold, warm)

  let t0 = null, last = -1, sub = '', onSub = () => {}
  const hand = new V(), top = new V(), tmp = new V(), a = new V(), look = new V()
  const world = (obj) => root.worldToLocal(obj.getWorldPosition(tmp))

  // sovg'a qutisi, loy va panda og'zi
  const mud = add(new THREE.CircleGeometry(0.75, 24).rotateX(-Math.PI / 2), std(0x3d2a1c, { roughness: 0.15 }), 0, 0.09, 0.55)
  const gift = group()
  add(new THREE.BoxGeometry(0.36, 0.3, 0.36), std(0x2e9bdb), 0, 0, 0, gift)
  add(new THREE.BoxGeometry(0.38, 0.32, 0.08), gold, 0, 0, 0, gift); add(new THREE.BoxGeometry(0.08, 0.32, 0.38), gold, 0, 0, 0, gift)
  const lips = add(new THREE.CircleGeometry(0.11, 20, Math.PI, Math.PI), glow(0x5a0f18), 0, 1.72, 0.69, kid.body)
  lips.visible = false

  // [boshi, oxiri, kim, gap]
  const LINES = [[0.05, 1.2, 'kid', 'Look! I practiced for you!'], [2.5, 5.4, 'kid', "Why does being small mean I don't matter?"],
    [6, 9.5, 'boss', 'Get up, little champion. True strength is inside your heart!'], [10.8, 11.8, 'kid', "I won't give up!"],
    [12.6, 15, 'kid', 'Stand with me! Subscribe for part two!']]
  let spoken = -1
  const say = (who, text) => {
    if (!window.speechSynthesis) return
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'; u.volume = 1; u.pitch = who === 'kid' ? 1.7 : 0.6; u.rate = who === 'kid' ? 1.05 : 1.1
    speechSynthesis.speak(u)
  }

  const update = (now) => {
    if (t0 === null) return
    const t = Math.min(now - t0, 15)
    LINES.forEach(([from, , who, text], i) => { if (i > spoken && t >= from) { spoken = i; say(who, text) } })
    const line = LINES.find(([from, to]) => t >= from && t < to)
    const talk = line ? 0.25 + Math.abs(Math.sin(t * 14)) : 0
    const s = SUBS.find(([x, y]) => t >= x && t < y), text = s ? s[2] : ''
    if (text !== sub) { sub = text; onSub(s ? { a: s[2], b: s[3] } : null) }

    // panda: yugurib keladi, turtiladi, yiqiladi, keyin turadi
    const run = S(t, 0, 0.9), hit = S(t, 1, 1.4), stand = S(t, 9.8, 10.5)
    kid.root.position.set(C.x + mix(2.2, -0.5, run) + 0.5 * hit, t > 1 && t < 1.45 ? Math.sin((t - 1) / 0.45 * Math.PI) * 0.45 : 0, C.z)
    kid.root.scale.setScalar(0.72); kid.root.rotation.y = -1.57 * (1 - S(t, 1.1, 1.6))
    kid.pose(now, t < 0.9, t >= 1.45 && t < 9.8 ? 'sit' : null, 0)
    kid.body.rotation.x = -1.0 * hit * (1 - S(t, 1.6, 2.2)) + 0.28 * S(t, 2.2, 2.8) * (1 - stand)
    kid.ears.forEach((e, i) => { const up = 1 - S(t, 1, 2) + S(t, 9.5, 10.5); e.position.y = mix(2.15, 2.37, up); e.position.x = (i ? 1 : -1) * mix(0.55, 0.43, up) })
    kid.eyes.forEach((e) => e.scale.multiplyScalar(1.3))
    kid.arms.forEach((arm, i) => {
      if (t < 1) arm.rotation.set(-1.4, 0, (i ? -1 : 1) * 0.4)
      else if (t < 1.6) arm.rotation.set(-0.4, 0, (i ? 1 : -1) * 2)
      if (t > 10.1 && t < 10.7 && i === 0) arm.rotation.set(-2.3, 0, 0.6 + Math.sin(t * 20) * 0.15)
      if (t > 12.6 && i === 1) arm.rotation.set(-0.45, 0, 0.45)
    })
    lips.visible = line?.[2] === 'kid'; lips.scale.y = talk

    // sovg'a qo'ldan loyga uchadi
    const fall = S(t, 1, 1.5)
    gift.position.set(mix(kid.root.position.x - 0.55, 0.15, fall), mix(0.75, 0.22, fall) + Math.sin(fall * Math.PI) * 0.8, mix(0, 0.85, fall))
    gift.rotation.set(fall * 2.6, fall, fall * 0.7); mud.visible = t > 1.2 && t < 12.5

    kid.root.updateMatrixWorld(true)
    tears.forEach((d, i) => {
      const k = (t * 1.1 + i / 8) % 1
      d.visible = t > 2.2 && t < 9.8
      d.position.copy(world(kid.eyes[i % 2])); d.position.y -= k * k * 0.9; d.position.z += 0.06 + k * 0.08; d.scale.set(1, 1.5, 1)
    })
    crown.visible = false

    // Boss: o'ng qo'lida soyabon
    hero.root.visible = t >= 5.5
    hero.root.position.set(C.x + mix(2.4, 1, S(t, 5.5, 8.2)), 0, C.z + mix(5.5, 0.1, S(t, 5.5, 8.2)))
    hero.root.rotation.set(0, mix(Math.PI + 0.15, Math.PI * 2 - 0.35, S(t, 7.9, 8.8)), 0)
    hero.pose(now, t < 8.2, t >= 9.4 ? 'point' : null, 0)
    hero.glasses.visible = false
    hero.mouth.visible = line?.[2] === 'boss' || t > 12; hero.mouth.scale.y = line?.[2] === 'boss' ? talk : 0.8
    const [right, left] = hero.arms
    right.shoulder.rotation.set(-0.9, 0, 0.1); right.elbow.rotation.x = -1.1
    if (t >= 9.6 && t < 10.6) { left.shoulder.rotation.set(-1.2, 0, -0.7); left.elbow.rotation.x = -0.2 }
    if (t >= 10.6 && t < 11.6) { left.shoulder.rotation.set(-1.7, 0, -0.75); left.elbow.rotation.x = -0.35 }
    if (t >= 12.6) { left.shoulder.rotation.set(-0.7 - Math.sin(t * 5) * 0.12, 0, 0.2); left.elbow.rotation.x = -0.1 }
    hero.root.updateMatrixWorld(true)

    // ko'zoynak pandaning ko'ziga taqiladi, oxirida peshonaga suriladi
    shades.visible = t >= 10.4
    shades.position.copy(world(left.wrist)); shades.position.lerp(a.set(0, 1.44, 0.53), S(t, 10.9, 11.5))
    shades.position.y += 0.3 * S(t, 12.4, 12.8); shades.scale.setScalar(1.2)

    // soyabon doim tik
    hand.copy(world(right.wrist)); hand.y -= 0.08
    top.set(hand.x, Math.max(3.15, hand.y + 1.6), hand.z)
    pole.visible = canopy.visible = t >= 5.5
    canopy.position.copy(top); pole.position.copy(hand); pole.quaternion.identity(); pole.scale.y = top.y - hand.y
    const under = t >= 8.1
    warm.intensity = 7 * S(t, 8.1, 9.1); cold.intensity = 9 * (1 - 0.6 * S(t, 8.1, 9.1))

    drops.forEach(([x, y, z, v], i) => {
      const h = 7 - ((y + now * v) % 7), dry = t < 2.2 || (under && h < top.y && Math.hypot(x - top.x, z - top.z) < 1.55)
      o.position.set(x, h, z); o.scale.setScalar(dry ? 0 : 1); o.updateMatrix(); rain.setMatrixAt(i, o.matrix)
    })
    for (let i = 0; i < 70; i++) {
      const [x, , z] = drops[i], k = (now * 1.6 + i * 0.137) % 1, dry = t < 2.2 || (under && Math.hypot(x * 0.6 - top.x, z * 0.6 - top.z) < 1.55)
      o.position.set(x * 0.6, 0.11, z * 0.6); o.scale.setScalar(dry ? 0 : 0.03 + k * 0.22); o.updateMatrix(); rings.setMatrixAt(i, o.matrix)
    }
    rain.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true

    mockers.forEach((m, i) => {
      const push = i === 0 ? S(t, 0.8, 1) * (1 - S(t, 1.2, 1.6)) : 0, away = S(t, 1.8, 3.4)
      m.g.visible = t < 3.4
      m.g.position.set([-1.45, -2.1, -2.4][i] + push * 0.5 - away * 3, t > 1.2 ? Math.abs(Math.sin(t * 11 + i)) * 0.12 : 0, C.z * 0 + [0, -1, 0.8][i] - away * 1.5)
      m.g.rotation.y = mix(1.4, -1.9, S(t, 1.8, 2.2))
      m.arm.rotation.z = push ? -1.6 : -1.8 + Math.sin(t * 9 + i) * 0.5; m.arm.rotation.x = push * 1.4
    })

    heart.visible = arrow.visible = t >= 12.5
    heart.position.set(0.3, 3.75, 0.3); heart.scale.setScalar(S(t, 12.5, 13) * (1 + Math.max(0, Math.sin(t * 5)) * 0.15) + 0.01)
    arrow.position.set(0.1, 0.35 + Math.abs(Math.sin(t * 4)) * 0.18, 1.3)

    const [from, to, p1, p2, l1, l2] = SHOTS.find((q) => t <= q[1]), k = S(t, from, to)
    camera.position.set(...p1).lerp(a.set(...p2), k).add(C)
    look.set(...l1).lerp(a.set(...l2), k).add(C); camera.lookAt(look)
  }

  return {
    update,
    start: (now, cb) => { t0 = now; spoken = -1; sub = ''; onSub = cb; root.visible = kid.root.visible = true },
    stop: () => { window.speechSynthesis?.cancel(); t0 = null; root.visible = kid.root.visible = false; hero.root.visible = true },
    get on() { return t0 !== null },
  }
}
