import * as THREE from 'three'

export function createWorld(host) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300)
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  host.appendChild(renderer.domElement)

  // multfilm soyasi (toon)
  const grad = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat)
  grad.needsUpdate = true
  const mats = {}
  const toon = (c) => (mats[c] ||= new THREE.MeshToonMaterial({ color: c, gradientMap: grad }))
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c })

  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new THREE.Mesh(geo, typeof mat === 'number' ? toon(mat) : mat)
    m.position.set(x, y, z); parent.add(m); return m
  }
  const ball = (r) => new THREE.SphereGeometry(r, 16, 12)
  const cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s)
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
  const rnd = (a, b) => a + Math.random() * (b - a)

  const hemi = new THREE.HemisphereLight(0xfff1dd, 0x6a8f5a, 1.6)
  const sun = new THREE.DirectionalLight(0xffc27a, 1.8)
  sun.position.set(-10, 14, 8); scene.add(hemi, sun)

  // orol va ko'l
  add(cyl(15, 13, 2, 40), 0x86c45a, 0, -1, 0)
  add(cyl(13, 3, 9, 14), 0x8a6a58, 0, -6.5, 0)
  add(cyl(3, 3, 0.1, 30), 0x5cc8e0, -7, 0.02, 4)
  // tosh yo'l
  for (let z = 9; z > -5; z -= 1.2) add(cyl(0.6, 0.6, 0.1, 8), 0xd9cbb3, Math.sin(z) * 0.3, 0.03, z)

  // pagoda
  for (let i = 0; i < 3; i++) {
    const w = 4.4 - i * 1.1, y = i * 2
    add(box(w, 1.4, w * 0.8), 0xc0392b, 0, y + 0.7, -8)
    add(cyl(w * 0.35, w, 0.8, 4), 0x2f6f62, 0, y + 1.75, -8).rotation.y = Math.PI / 4
    add(box(w * 0.25, 0.7, 0.1), glow(0xffd27a), 0, y + 0.6, -8 + w * 0.4)
  }
  add(ball(0.35), 0xf2c14e, 0, 6.5, -8)

  // sakura
  const tree = (x, z, s) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g)
    add(cyl(0.25, 0.45, 2.4), 0x6b3f36, 0, 1.2, 0, g)
    ;[[0, 3, 0, 1.3], [-1, 2.6, 0.2, 0.9], [1, 2.7, -0.2, 1], [0.2, 3.9, 0, 0.8]].forEach(
      ([a, b, c, r], i) => add(ball(r), i % 2 ? 0xffb3c7 : 0xff8fb1, a, b, c, g))
  }
  tree(7, -5, 1.8); tree(-9, -3, 1.1); tree(9, 4, 0.9); tree(-4, -10, 0.8)

  // bambuk
  for (let i = 0; i < 45; i++) {
    const a = rnd(2.4, 3.7), r = rnd(11.5, 14), h = rnd(3, 6)
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    add(cyl(0.1, 0.12, h, 6), 0x4f9d4a, x, h / 2, z)
    add(ball(0.4), 0x72b84f, x, h, z).scale.y = 0.4
  }

  // yog'och ko'prik va kichik orolcha
  for (let i = 0; i < 12; i++) add(box(0.6, 0.15, 2), 0x9b6a43, 15 + i * 0.7, -0.2 - Math.sin((i / 11) * Math.PI) * 0.6, 0)
  add(cyl(3, 0.5, 4, 12), 0x86c45a, 25.5, -2.2, 0); tree(26, 0, 1)

  // tog'lar va sharshara
  ;[[-30, -40, 22], [5, -55, 30], [35, -35, 18]].forEach(([x, z, h]) => {
    add(cyl(0.8, h / 3, h, 7), 0x8d86b5, x, h / 2 - 10, z)
    add(ball(5), 0xfff0f3, x, h / 2 - 12, z + 5).scale.set(2, 0.4, 1)
  })
  const fall = add(box(1.6, 12, 0.3), new THREE.MeshBasicMaterial({ color: 0xbdefff, transparent: true, opacity: 0.8 }), -12, -6, 8)

  // chiroqli fonuslar
  const lamp = glow(0xff5a36)
  ;[-2, 2].forEach((x) => [6, 1, -4].forEach((z) => {
    add(cyl(0.08, 0.08, 1.6, 6), 0x5a2d22, x, 0.8, z)
    add(ball(0.32), lamp, x, 1.8, z).scale.y = 1.2
  }))

  // pingvin
  const penguin = new THREE.Group(), body = new THREE.Group()
  penguin.add(body); scene.add(penguin); penguin.position.set(0, 0, 4)
  add(ball(0.65), 0x26324a, 0, 0.85, 0, body).scale.y = 1.25
  add(ball(0.52), 0xffffff, 0, 0.75, 0.2, body).scale.y = 1.2
  ;[-0.22, 0.22].forEach((x) => {
    add(ball(0.09), 0x111111, x, 1.3, 0.56, body)
    add(ball(0.2), 0xffa53b, x, 0.08, 0.2, body).scale.set(1, 0.45, 1.5)
  })
  add(new THREE.ConeGeometry(0.15, 0.35, 10), 0xffa53b, 0, 1.12, 0.72, body).rotation.x = Math.PI / 2
  add(new THREE.TorusGeometry(0.48, 0.1, 8, 24), 0xd63031, 0, 0.98, 0, body).rotation.x = Math.PI / 2
  const wings = [-1, 1].map((s) => {
    const w = add(ball(0.28), 0x26324a, s * 0.68, 0.85, 0, body)
    w.scale.set(0.4, 1.5, 0.8); return w
  })

  // gulbarglar
  const petalGeo = new THREE.CircleGeometry(0.12, 5)
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffc0d3, side: THREE.DoubleSide })
  const petals = Array.from({ length: 90 }, () => add(petalGeo, petalMat, rnd(-16, 16), rnd(0, 10), rnd(-14, 14)))

  // yulduzlar
  const pts = []
  for (let i = 0; i < 300; i++) pts.push(rnd(-90, 90), rnd(5, 60), rnd(-90, -60))
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)),
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, fog: false }))
  scene.add(stars)

  const setNight = (n) => {
    scene.background = new THREE.Color(n ? 0x151a45 : 0xf6a9b8)
    scene.fog = new THREE.Fog(n ? 0x151a45 : 0xffc9a8, 35, 110)
    hemi.intensity = n ? 0.7 : 1.6; sun.intensity = n ? 0.5 : 1.8
    sun.color.set(n ? 0x8fa8ff : 0xffc27a); stars.visible = n
  }
  setNight(false)

  const input = { x: 0, y: 0 }, fx = []
  let action = null, start = 0
  const spawn = (obj, life, speed) => fx.push({ obj, life, speed })
  const act = (id) => {
    const p = penguin.position
    if (id === 'lantern') {
      const l = add(cyl(0.35, 0.25, 0.7), glow(0xffb347), p.x, 2, p.z)
      spawn(l, 14, 1.3)
    } else if (id === 'heart') {
      for (let i = 0; i < 6; i++) {
        const h = new THREE.Group(), m = glow(0xff3d6e)
        add(ball(0.15), m, -0.11, 0, 0, h); add(ball(0.15), m, 0.11, 0, 0, h)
        add(new THREE.ConeGeometry(0.24, 0.3, 12), m, 0, -0.18, 0, h).rotation.x = Math.PI
        h.position.set(p.x + rnd(-1, 1), rnd(1.5, 2.5), p.z + rnd(-0.5, 0.5)); scene.add(h)
        spawn(h, 2.5, 1)
      }
    } else { action = id; start = clock.elapsedTime }
  }

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize); resize()

  const clock = new THREE.Clock(), look = new THREE.Vector3()
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime
    const p = penguin.position, moving = Math.hypot(input.x, input.y) > 0.1
    if (moving) {
      action = null
      p.x += input.x * 5 * dt; p.z += input.y * 5 * dt
      const d = Math.hypot(p.x, p.z)
      if (d > 14) { p.x *= 14 / d; p.z *= 14 / d }
      penguin.rotation.y = Math.atan2(input.x, input.y)
    }
    body.position.y = 0; body.rotation.set(0, 0, moving ? Math.sin(t * 12) * 0.12 : 0)
    wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * 0.25))
    const k = t - start
    if (action === 'jump') { body.position.y = Math.sin(Math.min(k, 1) * Math.PI) * 2; body.rotation.y = Math.min(k, 1) * Math.PI * 2 }
    if (action === 'bow') body.rotation.x = Math.sin(Math.min(k / 1.6, 1) * Math.PI) * 0.8
    if (action === 'meditate') body.position.y = 0.8 + Math.sin(t * 2) * 0.15
    if (action === 'dance') {
      body.rotation.y = t * 4; body.position.y = Math.abs(Math.sin(t * 6)) * 0.4
      wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (1.5 + Math.sin(t * 8) * 0.6)))
    }
    petals.forEach((q, i) => {
      q.position.y -= dt * 0.8; q.position.x += Math.sin(t + i) * dt * 0.7
      q.rotation.x += dt * 2; q.rotation.y += dt
      if (q.position.y < 0) q.position.y = 10
    })
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.life -= dt; f.obj.position.y += f.speed * dt
      if (f.life < 0) { scene.remove(f.obj); fx.splice(i, 1) }
    }
    fall.material.opacity = 0.7 + Math.sin(t * 8) * 0.1
    camera.position.lerp(look.set(p.x * 0.7, 8, p.z + 13), 0.06)
    camera.lookAt(p.x * 0.7, 1.5, p.z - 2)
    renderer.render(scene, camera)
  })

  return {
    act, setNight,
    move: (x, y) => { input.x = x; input.y = y },
    dispose: () => {
      renderer.setAnimationLoop(null); removeEventListener('resize', resize)
      renderer.dispose(); renderer.domElement.remove()
    },
  }
}
