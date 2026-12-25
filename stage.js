import * as THREE from 'three'

export const STAGE = [22, 16]
const V = THREE.Vector3, rnd = (a, b) => a + Math.random() * (b - a)
const PALETTE = [0xff2e93, 0x19d3ff, 0xffc21a, 0x9b4dff, 0x2eea7a]

export function createStage({ scene, add, std, glow, box, cyl, ball, colliders }) {
  const [sx, sz] = STAGE, Y = 0.5, c = new THREE.Color(), o = new THREE.Object3D()
  const root = new THREE.Group(); root.position.set(sx, Y, sz); scene.add(root)
  const gold = std(0xffc229, { metalness: 0.75, roughness: 0.25, emissive: 0x553300 }), red = std(0xd3122a, { roughness: 0.35 })
  add(cyl(8.3, 8.8, 1.2, 48), red, 0, -0.62, 0, root)
  add(new THREE.TorusGeometry(8.3, 0.16, 8, 80), gold, 0, 0, 0, root).rotation.x = Math.PI / 2

  // LED pol
  const cells = []
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) if (Math.hypot(x, z) < 7.6) cells.push([x, z])
  const floor = new THREE.InstancedMesh(box(0.96, 0.06, 0.96), new THREE.MeshBasicMaterial(), cells.length)
  cells.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); floor.setMatrixAt(i, o.matrix); floor.setColorAt(i, c.set((x + z) & 1 ? 0x35123f : 0x641a4a)) })
  root.add(floor)

  // oltin ajdar: poldagi halqa va orqadagi arka
  const dragon = (pts, r) => {
    const curve = new THREE.CatmullRomCurve3(pts)
    add(new THREE.TubeGeometry(curve, 160, r, 8), gold, 0, 0, 0, root)
    const head = new THREE.Group(); head.position.copy(pts[pts.length - 1]); root.add(head)
    add(ball(r * 2.6, 14), gold, 0, 0, 0, head).scale.set(1, 0.8, 1.3)
    add(box(r * 3, r * 1.2, r * 3), gold, 0, -r * 0.6, r * 3, head)
    for (const d of [-1, 1]) {
      add(new THREE.ConeGeometry(r * 0.7, r * 5, 8), red, d * r * 1.5, r * 3, -r, head).rotation.z = -d * 0.5
      add(ball(r * 0.6, 8), glow(0x35ffd0, 3), d * r * 1.3, r, r * 2.6, head)
    }
  }
  dragon(Array.from({ length: 40 }, (_, i) => { const a = i * 0.155, q = 5.4 + Math.sin(i * 0.9) * 0.45; return new V(Math.cos(a) * q, 0.07, Math.sin(a) * q) }), 0.09)
  dragon(Array.from({ length: 30 }, (_, i) => { const a = Math.PI - (i / 29) * Math.PI * 0.95; return new V(Math.cos(a) * 5.6 + Math.sin(i * 1.3) * 0.25, Math.sin(a) * 6 + 0.4, -7.2 + Math.cos(i * 1.3) * 0.35) }), 0.26)
  add(new THREE.TorusGeometry(5.6, 0.12, 8, 64, Math.PI), glow(0xff2e93, 2), 0, 0.3, -7.6, root)

  // ustunlar, fonuslar, projektorlar
  const lamps = [], beams = []
  ;[2.6, 3.5, 4.2, 5.2, 5.9, 0.55].forEach((a, i) => {
    const x = Math.cos(a) * 7.9, z = Math.sin(a) * 7.9
    add(cyl(0.22, 0.28, 5, 12), red, x, 2.5, z, root)
    for (const h of [0.3, 2.5, 4.8]) add(cyl(0.34, 0.34, 0.16, 12), gold, x, h, z, root)
    colliders.push([sx + x, sz + z, 0.35])
    const mat = glow(PALETTE[i % 5], 1.8); lamps.push(mat)
    add(ball(0.45, 14), mat, x * 0.9, 4, z * 0.9, root).scale.y = 1.25
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.3, 14, 20, 1, true).rotateX(Math.PI).translate(0, 7, 0),
      new THREE.MeshBasicMaterial({ color: PALETTE[(i + 1) % 5], transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: 2, fog: false }))
    beam.position.set(x, 5, z); root.add(beam); beams.push(beam)
  })

  // muxlislar (InstancedMesh)
  const fans = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * Math.PI * 2 + 0.1, r = 9.8 + (i % 3) * 1.1
    const x = sx + Math.cos(a) * r, z = sz + Math.sin(a) * r
    colliders.push([x, z, 0.45])
    return { x, z, kind: i % 4, face: Math.atan2(sx - x, sz - z), o: i * 0.37 }
  })
  const BODY = [0xffffff, 0xffd3e3, 0xff8a2a, 0x3fc5ff], LIMB = [0x1c1a22, 0xffffff, 0x6b2f14, 0xffd21a]
  // joylashuv, o'lcham, rang
  const parts = [
    [ball(0.36, 12), [0, 0.45, 0], [1, 1.1, 0.9], (k) => BODY[k]],
    [ball(0.3, 12), [0, 1.02, 0], [1, 1, 1], (k) => BODY[k]],
    ...[-1, 1].map((d) => [ball(0.11, 8), [d * 0.2, 1.3, 0], [1, 1, 0.6], (k) => LIMB[k], d, 'ear']),
    ...[-1, 1].map((d) => [new THREE.CapsuleGeometry(0.07, 0.3, 3, 8).translate(0, 0.2, 0), [d * 0.3, 0.65, 0], [1, 1, 1], (k) => LIMB[k], d, 'arm']),
    ...[-1, 1].map((d) => [ball(0.04, 6), [d * 0.11, 1.07, 0.28], [1, 1, 1], () => 0x111111]),
    [new THREE.ConeGeometry(0.06, 0.14, 8).rotateX(Math.PI / 2), [0, 0.98, 0.32], [1, 1, 1], (k) => (k === 3 ? 0xff9d00 : 0x2a1a1a)],
  ]
  const meshes = parts.map(([geo, , , color]) => {
    const m = new THREE.InstancedMesh(geo, std(0xffffff), 30)
    fans.forEach((f, i) => m.setColorAt(i, c.set(color(f.kind))))
    m.frustumCulled = false; scene.add(m); return m
  })
  const sticks = new THREE.InstancedMesh(cyl(0.04, 0.04, 0.55, 6).translate(0, 0.65, 0), new THREE.MeshBasicMaterial(), 30)
  fans.forEach((f, i) => sticks.setColorAt(i, c.set(PALETTE[i % 5]).multiplyScalar(2.5)))
  sticks.frustumCulled = false; scene.add(sticks)
  const base = new THREE.Object3D(), child = new THREE.Object3D(); base.add(child)
  const crowd = (b, on) => {
    fans.forEach((f, i) => {
      const jump = on ? Math.abs(Math.sin((b + f.o) * Math.PI)) : 0
      base.position.set(f.x, jump * 0.45, f.z); base.rotation.y = f.face; base.updateMatrix()
      parts.forEach(([, pos, sc, , d, type], j) => {
        child.position.set(...pos); child.scale.set(...sc); child.rotation.set(0, 0, 0)
        if (type === 'ear') child.scale.y = f.kind === 1 ? 2.8 : f.kind === 2 ? 1.6 : f.kind === 3 ? 0.4 : 1
        if (type === 'arm') child.rotation.z = -d * (on ? 0.35 + Math.sin(b * Math.PI * 2) * 0.35 : 2.6)
        if (j === 1 && on) child.rotation.z = Math.sin(b * Math.PI + f.o) * 0.2
        child.updateMatrix(); meshes[j].setMatrixAt(i, child.matrix.premultiply(base.matrix))
      })
      child.position.set(0.5, on ? 0.75 : 0.2, 0.1); child.scale.setScalar(1); child.rotation.set(0, 0, on ? Math.sin(b * Math.PI + f.o) * 0.6 : -0.3)
      child.updateMatrix(); sticks.setMatrixAt(i, child.matrix.premultiply(base.matrix))
    })
    ;[...meshes, sticks].forEach((m) => (m.instanceMatrix.needsUpdate = true))
  }

  // konfetti, gulbarg va oltin favvoralar
  const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ side: 2 }), 320)
  const conf = Array.from({ length: 320 }, (_, i) => { bits.setColorAt(i, c.set(i % 4 ? PALETTE[i % 5] : 0xffa6c9)); return { p: new V(0, -9, 0), v: new V() } })
  bits.frustumCulled = false; root.add(bits)
  const pos = new Float32Array(900), sg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(0xffc229).multiplyScalar(3), size: 0.13 }))
  sparks.frustumCulled = false; root.add(sparks)

  let last = -1
  crowd(0, false)
  const update = (t, dt, b, on, p) => {
    if (Math.hypot(p.x - sx, p.z - sz) > 45) return
    crowd(b, on)
    const n = Math.floor(b), peak = on && Math.floor(b / 8) % 2 === 1
    if (on && n !== last) {
      last = n
      cells.forEach(([x, z], i) => floor.setColorAt(i, c.set(PALETTE[(Math.abs(x) + Math.abs(z) + n) % 5]).multiplyScalar((x + z + n) & 1 ? 1.1 : 0.25)))
      floor.instanceColor.needsUpdate = true
      lamps.forEach((m, i) => m.color.set(PALETTE[(i + n) % 5]).multiplyScalar(2))
    }
    beams.forEach((m, i) => { m.visible = on; m.rotation.set(Math.sin(t * 1.3 + i) * 0.6, 0, Math.cos(t * 0.9 + i * 2) * 0.6) })
    conf.forEach((q, i) => {
      if (q.p.y < 0.05) {
        if (peak && Math.random() < dt * 0.8) { q.p.set(rnd(-6, 6), 0.1, rnd(-6, 2)); q.v.set(rnd(-1, 1), rnd(5, 9), rnd(-1, 1)) }
        else q.p.y = -9
      } else { q.v.y = Math.max(q.v.y - 7 * dt, -1.2); q.p.addScaledVector(q.v, dt) }
      o.position.copy(q.p); o.rotation.set(t * 4 + i, t * 3 + i, 0); o.updateMatrix(); bits.setMatrixAt(i, o.matrix)
    })
    bits.instanceMatrix.needsUpdate = true
    sparks.visible = peak
    if (peak) {
      for (let i = 0; i < 300; i++) {
        const a = [2.9, 3.9, 5.5, 0.25][i % 4], k = (t * 0.9 + i * 0.0137) % 1
        pos.set([Math.cos(a) * 7.2 + Math.sin(i * 7) * k, k * 9 - k * k * 6, Math.sin(a) * 7.2 + Math.cos(i * 11) * k], i * 3)
      }
      sg.attributes.position.needsUpdate = true
    }
  }
  return { update }
}
