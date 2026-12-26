import * as THREE from 'three'

const V = THREE.Vector3, C = new V(0, 0, -1)
const S = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp
// [boshi, oxiri, kamera1, kamera2, nishon1, nishon2]
const SHOTS = [
  [0, 2.5, [0, 2.3, 6.5], [0, 1.45, 3.2], [0, 1.2, 0], [0, 1.25, 0]],
  [2.5, 5.5, [0, 1.45, 3.2], [1, 3, 10], [0, 1.25, 0], [-1.2, 1, -1.5]],
  [5.5, 9, [1.8, 0.6, -4.5], [2.6, 1.3, -5], [-0.4, 1.7, 2], [-0.6, 1.8, 0]],
  [9, 12, [2.2, 1.8, 6.4], [0.8, 1.7, 6], [-0.6, 1.5, 0], [-0.6, 1.4, 0]],
  [12, 15, [-0.6, 2, 7.2], [-0.6, 1.8, 6], [-0.6, 1.7, 0], [-0.6, 1.6, 0]],
]
const SUBS = [[0.5, 2.5, 'Everyone laughed at him...'], [3, 5.5, 'Because he couldn’t dance like them...'], [6, 9, 'Until a true friend arrived...'],
  [9.2, 12, 'He gave him hope... and a dream ✨'], [12, 15.1, 'Part 2: The Comeback! 🔥', 'Subscribe for Part 2 ❤️']]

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
  const heart = group(), pink = glow(0xff5c8a, 1.8)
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

  const update = (now) => {
    if (t0 === null) return
    const t = Math.min(now - t0, 15)

    // ovoz: sokin pianino, keyin qo'ng'iroqcha
    const n = Math.floor(t / 0.75)
    if (n !== last && t < 15) {
      last = n; beat.sfx('note', [440, 523, 392, 330][n % 4])
      if (t > 5.5) beat.sfx('note', [1047, 1319, 1175, 1568][n % 4])
      if (t < 8.5) beat.sfx('rain')
      if (n === 16) beat.sfx('chime')
    }
    const s = SUBS.find(([x, y]) => t >= x && t < y), text = s ? s[2] : ''
    if (text !== sub) { sub = text; onSub(s ? { a: s[2], b: s[3] } : null) }

    // panda
    const hope = S(t, 9, 10)
    kid.root.position.copy(C); kid.root.scale.setScalar(0.72)
    kid.root.rotation.y = -1.9 * S(t, 2.8, 3.2) * (1 - S(t, 3.9, 4.3))
    kid.pose(now, false, t < 9 ? 'sit' : null, 0)
    const sob = t > 4.4 && t < 5.5 ? Math.sin(t * 22) * 0.025 : 0
    kid.body.rotation.x = 0.28 * (1 - hope) - 0.12 * hope * (1 - S(t, 12, 12.5)); kid.body.position.y += sob
    kid.ears.forEach((e, i) => { e.position.y = mix(2.15, 2.37, hope); e.position.x = (i ? 1 : -1) * mix(0.55, 0.43, hope) })
    kid.eyes.forEach((e) => e.scale.multiplyScalar(t < 2.5 ? 1.25 : mix(1.1, 1.4, hope)))
    const reach = t > 3.1 && t < 4, cover = t > 4.3 && t < 5.6, hug = t > 11.6
    kid.arms.forEach((arm, i) => {
      if (reach && i === 1) arm.rotation.set(-1.6, 0, 0)
      if (cover) arm.rotation.set(-2.25, 0, (i ? -1 : 1) * 0.5)
      if (hug) arm.rotation.set(-1.15, 0, (i ? -1 : 1) * 0.7)
      if (t > 13 && i === 0) arm.rotation.set(-0.35, 0, -0.5)
    })

    // ko'z yoshi aynan ko'zdan oqadi
    kid.root.updateMatrixWorld(true)
    tears.forEach((d, i) => {
      const k = (t * 1.1 + i / 8) % 1
      d.visible = t < 9 && !cover
      d.position.copy(world(kid.eyes[i % 2])); d.position.y -= k * k * 0.9; d.position.z += 0.06 + k * 0.08; d.scale.set(1, 1.5, 1)
    })
    crown.position.set(0.05, t < 9 ? 0.6 : 0.08, t < 9 ? 0.62 : 0.85); crown.rotation.set(0.5, 0, 0.45); crown.visible = t < 11.6

    // do'st keladi, tiz cho'kadi
    hero.root.visible = t >= 5.5
    const walk = S(t, 5.5, 8.2), kneel = t >= 9.1
    hero.root.position.set(C.x + mix(-2.2, -1.35, walk), 0, C.z + mix(5.5, 0.15, walk))
    hero.root.rotation.set(0, t < 8 ? Math.PI - 0.15 : mix(Math.PI - 0.15, 0.55, S(t, 8, 8.9)) , 0)
    hero.pose(now, t < 8.2, kneel ? 'point' : null, 0)
    hero.glasses.visible = false; hero.mouth.visible = kneel
    const [right, left] = hero.arms
    right.shoulder.rotation.set(-1.0, 0, -0.1); right.elbow.rotation.x = -0.9
    if (t >= 9.2 && t < 10.5) { left.shoulder.rotation.set(-1.7 - Math.sin(t * 7) * 0.12, 0, -0.45); left.elbow.rotation.x = -0.3 }
    if (t >= 10.5 && t < 11.6) { left.shoulder.rotation.set(-1.15, 0, -0.5); left.elbow.rotation.x = -0.35 }
    if (t >= 12.6) { left.shoulder.rotation.set(-0.7 - Math.sin(t * 5) * 0.12, 0, 0.2); left.elbow.rotation.x = -0.1 }
    hero.root.updateMatrixWorld(true)

    // ko'zoynak: do'st qo'lidan panda bag'riga
    shades.visible = t >= 10.3
    const give = S(t, 11, 11.7)
    shades.position.copy(world(left.wrist)); shades.position.lerp(a.set(0, 0.78, 0.66), give); shades.scale.setScalar(1.1)

    // soyabon va iliq nur
    const under = t >= 8.3
    pole.visible = canopy.visible = t >= 5.5
    hand.copy(world(right.wrist)); hand.y -= 0.05
    top.set(hand.x, hand.y + 1.7, hand.z).lerp(a.set(-0.45, 3.15, 0.1), S(t, 7.6, 8.4))
    canopy.position.copy(top)
    pole.position.copy(hand); a.copy(top).sub(hand); pole.scale.y = a.length(); pole.quaternion.setFromUnitVectors(look.set(0, 1, 0), a.normalize())
    warm.intensity = 14 * S(t, 8.3, 9.3); cold.intensity = 12 * (1 - 0.6 * S(t, 8.3, 9.3))

    drops.forEach(([x, y, z, v], i) => {
      const h = 7 - ((y + now * v) % 7), dry = under && h < top.y && Math.hypot(x - top.x, z - top.z) < 1.55
      o.position.set(x, h, z); o.scale.setScalar(dry ? 0 : 1); o.updateMatrix(); rain.setMatrixAt(i, o.matrix)
    })
    for (let i = 0; i < 70; i++) {
      const [x, , z] = drops[i], k = (now * 1.6 + i * 0.137) % 1, dry = under && Math.hypot(x * 0.6 - top.x, z * 0.6 - top.z) < 1.55
      o.position.set(x * 0.6, 0.06, z * 0.6); o.scale.setScalar(dry ? 0 : 0.03 + k * 0.22); o.updateMatrix(); rings.setMatrixAt(i, o.matrix)
    }
    rain.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true

    mockers.forEach((m, i) => {
      const away = S(t, 4, 5.5)
      m.g.visible = t > 2.4 && t < 5.6
      m.g.position.set(m.x - away * 3, Math.abs(Math.sin(t * 9 + i)) * 0.1, m.z - away * 1.5)
      m.g.rotation.y = mix(1.1, -1.9, S(t, 4, 4.4)); m.arm.rotation.z = -1.8 + Math.sin(t * 9 + i) * 0.6
    })

    heart.visible = arrow.visible = t >= 12.4
    heart.position.set(-0.6, 3.75, 0.2); heart.scale.setScalar(S(t, 12.4, 13) * (1 + Math.max(0, Math.sin(t * 5)) * 0.15) + 0.01)
    arrow.position.set(-0.7, 0.35 + Math.abs(Math.sin(t * 4)) * 0.18, 1.2)

    const [from, to, p1, p2, l1, l2] = SHOTS.find((q) => t <= q[1]), k = S(t, from, to)
    camera.position.set(...p1).lerp(a.set(...p2), k).add(C)
    look.set(...l1).lerp(a.set(...l2), k).add(C); camera.lookAt(look)
  }

  return {
    update,
    start: (now, cb) => { t0 = now; last = -1; sub = ''; onSub = cb; root.visible = kid.root.visible = true },
    stop: () => { t0 = null; root.visible = kid.root.visible = false; hero.root.visible = true },
    get on() { return t0 !== null },
  }
}
