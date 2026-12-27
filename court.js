import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// tribuna: qirol, sehrgar, qo'riqchilar va tomoshabinlar (InstancedMesh)
export function createCourt(root) {
  const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
  const box = (w, h, d) => new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.2)
  const add = (geo, mat, x, y, z, p = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m }
  const stone = std(0x574a70), gold = std(0xf2b83a, { metalness: 0.8, roughness: 0.3 })
  const N = 24, people = Array.from({ length: N }, (_, i) => {
    const role = i === 0 ? 'king' : i === 1 ? 'wizard' : i < 6 ? 'guard' : 'villager'
    const slot = [0, -1, -2, 2, -3, 3][i] ?? (i % 2 ? 1 : -1) * (1 + Math.floor((i - 6) / 2))
    const a = -Math.PI / 2 + slot * 0.145, row = role === 'villager' ? i % 2 : 0, r = 10.6 + row * 1.2
    const x = Math.cos(a) * r, z = Math.sin(a) * r, y = role === 'king' ? 2.6 : 1.4 + row * 0.9
    add(box(1.5, y + 1, 1.3), stone, x, (y - 1) / 2, z).rotation.y = -a - Math.PI / 2
    return { role, x, y, z, face: Math.atan2(-x, -z), o: i * 0.7 }
  })
  const pick = (p, i, list) => list[i % list.length]
  const BODY = { king: 0xb3121f, wizard: 0x2541a8, guard: 0xbfc8d6 }, SKIN = 0xe8b58c
  const color = (p, i) => BODY[p.role] ?? pick(p, i, [0x2e9bdb, 0x45b36b, 0xf08a2c, 0x9b59d0, 0xe85d8f, 0xf2d43a])
  // [geometriya, joy, rang, qo'l tomoni]
  const parts = [
    [box(0.62, 0.68, 0.34), [0, 0.92, 0], color],
    [box(0.44, 0.42, 0.42), [0, 1.48, 0], () => SKIN],
    [box(0.48, 0.16, 0.46), [0, 1.74, 0], (p, i) => (p.role === 'guard' ? 0xdfe6f2 : pick(p, i, [0x3b2215, 0xd9a441, 0x17100c, 0x8a3b1e]))],
    ...[-1, 1].map((d) => [box(0.27, 0.6, 0.3), [d * 0.16, 0.3, 0], () => 0x241c30]),
    ...[-1, 1].map((d) => [box(0.2, 0.62, 0.22).translate(0, -0.24, 0), [d * 0.43, 1.2, 0], color, d]),
    ...[-1, 1].map((d) => [box(0.06, 0.08, 0.03), [d * 0.1, 1.52, 0.22], () => 0x120c10]),
    [box(0.16, 0.07, 0.03), [0, 1.37, 0.22], () => 0x6a1d22],
  ]
  const meshes = parts.map(([geo, , c]) => {
    const m = new THREE.InstancedMesh(geo, std(0xffffff), N), col = new THREE.Color()
    people.forEach((p, i) => m.setColorAt(i, col.set(c(p, i))))
    m.frustumCulled = false; root.add(m); return m
  })
  // maxsus bezaklar
  const extras = people.slice(0, 6).map((p) => {
    const g = new THREE.Group(); root.add(g)
    if (p.role === 'king') {
      add(new THREE.CylinderGeometry(0.27, 0.24, 0.22, 8, 1, true), std(0xf2b83a, { metalness: 0.8, side: 2 }), 0, 1.93, 0, g)
      for (let k = 0; k < 6; k++) add(new THREE.ConeGeometry(0.06, 0.18, 6), gold, Math.sin(k * 1.05) * 0.25, 2.1, Math.cos(k * 1.05) * 0.25, g)
      add(new THREE.ConeGeometry(0.22, 0.5, 10), std(0xf4f4f4), 0, 1.15, 0.24, g).rotation.x = Math.PI
      add(box(0.95, 1.25, 0.1), std(0x8f0d18), 0, 0.8, -0.24, g)
      add(box(1.2, 2.2, 0.2), gold, 0, 1.1, -0.45, g)
    } else if (p.role === 'wizard') {
      add(new THREE.ConeGeometry(0.34, 0.85, 16), std(0x1d2f86), 0, 2.2, 0, g)
      add(new THREE.ConeGeometry(0.2, 0.55, 10), std(0xf4f4f4), 0, 1.12, 0.24, g).rotation.x = Math.PI
      add(new THREE.CylinderGeometry(0.035, 0.045, 2, 8), std(0x6b4a2a), 0.62, 1, 0.2, g)
      add(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: 0x7dfff0 }), 0.62, 2.1, 0.2, g)
    } else {
      add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8), std(0x6b4a2a), 0.6, 1.15, 0.2, g)
      add(new THREE.ConeGeometry(0.1, 0.35, 8), std(0xdfe6f2, { metalness: 0.9, roughness: 0.2 }), 0.6, 2.45, 0.2, g)
    }
    return g
  })
  const base = new THREE.Object3D(), child = new THREE.Object3D()
  return (t, mood) => {
    people.forEach((p, i) => {
      const s = Math.sin(t * 8 + p.o), jump = mood === 'cheer' && p.role === 'villager' ? Math.abs(s) * 0.3 : 0
      const rise = p.role === 'king' && mood !== 'idle' ? 0.25 : 0, back = mood === 'fear' ? 0.35 : 0
      base.position.set(p.x - Math.sin(p.face) * back, p.y + jump + rise, p.z - Math.cos(p.face) * back); base.rotation.set(0, p.face, 0); base.updateMatrix()
      parts.forEach(([, pos, , d], j) => {
        child.position.set(...pos); child.rotation.set(0, 0, 0); child.scale.set(1, 1, 1)
        if (d) {
          if (mood === 'shock') child.rotation.set(-0.5, 0, d * 2.55)
          if (mood === 'fear') child.rotation.set(-1.5, 0, -d * 0.4)
          if (mood === 'cheer') child.rotation.set(-1.5, 0, -d * (0.15 + Math.abs(Math.sin(t * 11 + p.o)) * 0.6))
        }
        if (j === parts.length - 1 && (mood === 'shock' || mood === 'cheer')) child.scale.set(1, 2.4, 1)
        child.updateMatrix(); meshes[j].setMatrixAt(i, child.matrix.premultiply(base.matrix))
      })
      if (i < 6) { extras[i].position.copy(base.position); extras[i].rotation.y = p.face }
    })
    meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true))
  }
}
