import * as THREE from 'three'

export function addNpcs({ scene, add, std, glow, ball, cyl, box, ground, colliders, cloudTex }) {
  const list = []
  const oval = (p, mat, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(ball(r, 18), mat, x, y, z, p); m.scale.set(sx, sy, sz); return m }
  const cone = (p, mat, r, h, x, y, z) => add(new THREE.ConeGeometry(r, h, 10), mat, x, y, z, p)
  const dark = std(0x1d1510, { roughness: 0.15 }), white = std(0xfff4e4), wood = std(0x7a4a2a), gold = std(0xe8b23a, { metalness: 0.7, roughness: 0.3 })
  const eyes = (p, y, z, gap) => [-gap, gap].map((x) => { const e = oval(p, dark, 0.075, x, y, z); oval(e, glow(0xffffff), 0.025, 0.02, 0.03, 0.06); return e })

  // umumiy asos: tana, kiyim, bosh, qo'llar, oyoqlar
  const make = (info, x, z, skin, robe, build) => {
    const root = new THREE.Group(), head = new THREE.Group()
    root.position.set(x, ground(x, z), z); scene.add(root)
    const fur = std(skin), cloth = std(robe)
    add(cyl(0.38, 0.68, 1.15, 16), cloth, 0, 0.8, 0, root)
    add(new THREE.TorusGeometry(0.5, 0.07, 8, 24), gold, 0, 0.82, 0, root).rotation.x = Math.PI / 2
    head.position.y = 1.75; root.add(head)
    oval(head, fur, 0.48, 0, 0, 0)
    const arms = [-1, 1].map((d) => {
      const a = new THREE.Group(); a.position.set(d * 0.45, 1.22, 0); root.add(a)
      add(new THREE.CapsuleGeometry(0.13, 0.45, 4, 10), cloth, 0, -0.28, 0, a); oval(a, fur, 0.13, 0, -0.62, 0); return a
    })
    ;[-0.25, 0.25].forEach((d) => oval(root, fur, 0.2, d, 0.12, 0.2, 1, 0.6, 1.5))
    const npc = { ...info, root, head, arms, eyes: eyes(head, 0.08, 0.45, 0.17) }
    npc.move = build({ root, head, fur, arms })
    colliders.push([x, z, 0.8]); list.push(npc)
  }

  make({ name: 'Hikmat bobo', face: '🦉', lines: ['Daraxt shoshilmaydi, ammo har bahor gullaydi.', 'Sevgi — har kuni suv quyiladigan niholdir.', 'Topshiriq: tomosha maydonidan vodiyga qarab, bir-biringizga tilak ayting.'] }, 74, -55, 0x9a7b5c, 0x4d4a8c, ({ root, head, fur }) => {
    ;[-0.18, 0.18].forEach((d) => { oval(head, white, 0.19, d, 0.08, 0.35, 1, 1, 0.5); cone(head, fur, 0.13, 0.4, d * 1.9, 0.48, 0).rotation.z = -d * 2 })
    cone(head, std(0xf0a030), 0.1, 0.25, 0, -0.1, 0.52).rotation.x = 2.4
    head.children.filter((m) => m.geometry.parameters.radius === 0.075).forEach((e) => (e.position.z = 0.48))
    add(box(0.7, 0.08, 0.5), std(0x8a1f18), 0, 0.95, 0.72, root).rotation.x = 0.5
    add(box(0.62, 0.05, 0.44), white, 0, 1.0, 0.72, root).rotation.x = 0.5
    return (t) => { head.rotation.z = Math.sin(t * 0.7) * 0.12; root.scale.y = 1 + Math.sin(t * 1.5) * 0.02 }
  })

  make({ name: 'Tikan ustoz', face: '🦔', lines: ['Kuch mushakda emas, sabrda.', 'Nafas oling, keyin harakat qiling.', 'Topshiriq: maydonda uch marta ta’zim va bir marta sakrash bajaring.'] }, 14, 8, 0xd9b48c, 0x2e7d4f, ({ head, arms }) => {
    const spike = std(0x5b4030)
    for (let i = 0; i < 46; i++) {
      const v = new THREE.Vector3(Math.sin(i * 2.4), Math.cos(i * 0.9), -Math.abs(Math.cos(i * 1.7)) + 0.25).normalize()
      cone(head, spike, 0.08, 0.35, v.x * 0.52, v.y * 0.52, v.z * 0.52).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)
    }
    oval(head, dark, 0.08, 0, -0.08, 0.55)
    return (t) => arms.forEach((a, i) => (a.rotation.x = -Math.max(0, Math.sin(t * 4 + i * Math.PI)) * 1.6))
  })

  make({ name: 'Navo', face: '🦊', lines: ['Har bir qalbning o‘z kuyi bor.', 'Kechqurun fonus yonida kuy yanada shirin.', 'Topshiriq: juftingiz bilan raqsga tushing.'] }, -60, 48, 0xe8722c, 0x8e3b8f, ({ root, head, fur, arms }) => {
    ;[-0.28, 0.28].forEach((d) => cone(head, fur, 0.17, 0.45, d, 0.52, 0))
    cone(head, white, 0.22, 0.45, 0, -0.1, 0.55).rotation.x = Math.PI / 2; oval(head, dark, 0.07, 0, -0.1, 0.79)
    add(cyl(0.035, 0.035, 0.9, 8), wood, 0, 1.45, 0.75, root).rotation.z = Math.PI / 2
    const tail = new THREE.Group(); tail.position.set(0, 0.5, -0.5); root.add(tail)
    oval(tail, fur, 0.3, 0, 0.2, -0.45, 1, 1, 1.9); oval(tail, white, 0.2, 0, 0.25, -1)
    arms.forEach((a, i) => a.rotation.set(-1.5, 0, i ? -0.5 : 0.5))
    return (t) => { tail.rotation.y = Math.sin(t * 2) * 0.4; head.rotation.z = Math.sin(t * 1.6) * 0.1 }
  })

  const pot = [-68, 51]
  make({ name: 'Qunduz oshpaz', face: '🦫', lines: ['Xush kelibsiz! Issiq sho‘rva tayyor.', 'Eng mazali taom birga yeyilganidir.', 'Topshiriq: choyxonaga kirib choy iching.'] }, -70, 50, 0x8a5a38, 0xc0392b, ({ root, head, fur, arms }) => {
    ;[-0.34, 0.34].forEach((d) => oval(head, fur, 0.13, d, 0.38, 0))
    oval(head, std(0xd8ab80), 0.22, 0, -0.14, 0.38, 1.3, 0.8, 1); oval(head, dark, 0.08, 0, -0.06, 0.6)
    add(box(0.09, 0.14, 0.04), white, 0, -0.27, 0.56, head)
    add(cyl(0.3, 0.4, 0.3, 16), white, 0, 0.55, 0, head)
    oval(root, std(0x3a2a20), 0.45, -0.1, 0.1, -0.75, 1, 0.2, 1.8)
    return (t) => { arms[1].rotation.set(-1.2 + Math.sin(t * 3) * 0.2, 0, Math.cos(t * 3) * 0.3) }
  })
  const [px, pz] = pot, py = ground(px, pz)
  add(cyl(0.7, 0.5, 0.8, 20), std(0x333038, { metalness: 0.6 }), px, py + 0.5, pz); colliders.push([px, pz, 0.8])
  const steam = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.35, depthWrite: false })); scene.add(s); return s })

  make({ name: 'Bug‘u qorovul', face: '🦌', lines: ['Bambuk egiladi, lekin sinmaydi.', 'Tunda gullar yo‘lni yoritadi.', 'Topshiriq: gulxan yonida isinib oling.'] }, 52, 44, 0xb9804c, 0x2f5f7a, ({ head, fur }) => {
    ;[-1, 1].forEach((d) => {
      oval(head, fur, 0.14, d * 0.48, 0.18, 0, 1.6, 0.6, 0.6)
      add(cyl(0.04, 0.06, 0.7, 6), wood, d * 0.25, 0.68, 0, head).rotation.z = -d * 0.45
      add(cyl(0.03, 0.04, 0.35, 6), wood, d * 0.5, 0.82, 0, head).rotation.z = -d * 1.3
    })
    oval(head, fur, 0.23, 0, -0.14, 0.38, 1, 0.8, 1.2); oval(head, dark, 0.08, 0, -0.08, 0.66)
    return (t) => (head.rotation.y = Math.sin(t * 0.5) * 0.5)
  })

  const near = (p) => list.find((n) => Math.hypot(p.x - n.root.position.x, p.z - n.root.position.z) < 2.6)
  const update = (t, p) => {
    for (const n of list) {
      const q = n.root.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz)
      if (!(n.root.visible = d < 90)) continue
      n.move(t)
      n.eyes.forEach((e) => (e.scale.y = (t + q.x) % 4 < 0.12 ? 0.1 : 1))
      if (d < 6) n.root.rotation.y = Math.atan2(dx, dz)
    }
    steam.forEach((s, i) => { const k = (t * 0.4 + i / 6) % 1; s.position.set(px, py + 1 + k * 1.6, pz); s.scale.setScalar(0.4 + k) })
  }
  return { near, update }
}
