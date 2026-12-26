import * as THREE from 'three'

const V = THREE.Vector3, LOOP = 33 // 33 zarb = 15 soniya
// [boshi, oxiri, kamera1, kamera2, nishon1, nishon2]  (9:16 kadrga sig'adigan masofalar)
const SHOTS = [
  [0, 4.4, [0.5, 5, 16], [1.15, 2.4, 9.5], [1.15, 1.6, 0], [1.15, 1.7, 0]],
  [4.4, 10, [4.5, 1, 9], [2.5, 1.4, 9.5], [1.15, 1.7, 0], [1.15, 1.7, 0]],
  [10, 17, [-6, 3.5, 8.5], [8, 3.5, 8.5], [1.15, 1.4, 0], [1.15, 1.4, 0]],
  [17, 23, [1.15, 2, 11], [1.15, 4, 13], [1.15, 2.2, 0], [1.15, 2.4, 0]],
  [23, 31.5, [0, 2.6, 9], [0, 2.1, 6.8], [0, 1.8, 0], [0, 1.8, 0]],
  [31.5, 33, [0, 2.1, 6.8], [0.5, 5, 16], [0, 1.8, 0], [1.15, 1.6, 0]],
]

export function createShow({ scene, camera, hero, love, me, mate, beat, stage }) {
  const S = new V(stage[0], 0.5, stage[1])
  const root = new THREE.Group(); root.position.copy(S); scene.add(root)
  const glow = (c, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false })
  const COLORS = [0xff2e93, 0x19d3ff, 0xffc21a, 0x9b4dff, 0x2eea7a], c = new THREE.Color(), o = new THREE.Object3D()

  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1, 0.3).translate(0, 0.5, 0), glow(0xffffff, 1), 28)
  for (let i = 0; i < 28; i++) bars.setColorAt(i, c.set(COLORS[i % 5]).multiplyScalar(1.6))
  bars.frustumCulled = false; root.add(bars)

  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256
  const g = cv.getContext('2d')
  g.fillStyle = '#e60023'; g.beginPath(); g.roundRect(8, 8, 1008, 240, 60); g.fill()
  g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke()
  g.fillStyle = '#fff'; g.font = 'bold 130px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUBSCRIBE ❤️', 512, 134)
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map, transparent: true, fog: false }))
  sign.position.set(0, 6.6, -6.4); sign.visible = false; root.add(sign)

  // oltin chaqmoq
  const bolts = new THREE.Group(); root.add(bolts); bolts.visible = false
  for (const x of [-4, 0.5, 4.5]) {
    let a = new V(x, 14, -3)
    for (let i = 1; i <= 8; i++) {
      const b = new V(x + (i % 2 ? 0.8 : -0.6), 14 - i * 1.6, -3)
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, a.distanceTo(b), 5), glow(0xffd23f, 4))
      m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize()); bolts.add(m); a = b
    }
  }

  const N = 300, burst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.11), new THREE.MeshBasicMaterial({ side: 2 }), N)
  const vel = Array.from({ length: N }, (_, i) => { burst.setColorAt(i, c.set(COLORS[i % 5])); return new V().randomDirection().multiplyScalar(2 + Math.random() * 4) })
  burst.frustumCulled = false; root.add(burst)

  // yurakcha va pastga ko'rsatuvchi strelka
  const heart = new THREE.Group(), pink = glow(0xff3d77, 1.4)
  for (const x of [-0.2, 0.2]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), pink); m.position.set(x, 0.1, 0); heart.add(m) }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.55, 24), pink); tip.rotation.x = Math.PI; tip.position.y = -0.22; heart.add(tip)
  const arrow = new THREE.Group(), gold = glow(0xffd23f, 1.5)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 12), gold); shaft.position.y = 0.3; arrow.add(shaft)
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.38, 16), gold); head.rotation.x = Math.PI; head.position.y = -0.15; arrow.add(head)
  root.add(heart, arrow); heart.visible = arrow.visible = false

  let on = false, last = -1
  const a = new V(), b2 = new V(), look = new V()
  const hit = (n) => {
    if (n === 0 || n === 10) { beat.sfx('boom'); beat.sfx('cheer') }
    if (n === 4) beat.sfx('firework')
    if (n === 23 || n === 27) beat.sfx('chime')
  }
  const update = (t) => {
    const raw = beat.beat(), n = raw % LOOP
    for (let i = 0; i < 28; i++) {
      o.position.set(-6.75 + i * 0.5, 0, -8.4); o.scale.set(1, beat.on ? 0.6 + 4.5 * Math.abs(Math.sin(raw * Math.PI * 0.5 + i * 0.7)) * (1 - (raw % 1) * 0.5) : 0.4, 1)
      o.updateMatrix(); bars.setMatrixAt(i, o.matrix)
    }
    bars.instanceMatrix.needsUpdate = true
    if (!on) return
    const whole = Math.floor(n)
    if (whole !== last) hit((last = whole))

    // portlash: 0 va 18-zarbda
    const age = (n >= 10 ? n - 10 : n) * (60 / 132)
    burst.visible = age < 2.5
    vel.forEach((v, i) => {
      const k = 1 - Math.exp(-age * 2)
      o.position.set(v.x * k, 2.5 + v.y * k - age * age * 0.8, v.z * k); o.rotation.set(t * 5 + i, t * 3, 0); o.scale.setScalar(1); o.updateMatrix(); burst.setMatrixAt(i, o.matrix)
    })
    burst.instanceMatrix.needsUpdate = true
    bolts.visible = n < 2 && Math.floor(n * 6) % 2 === 0
    sign.visible = n >= 23 && n < 32; sign.scale.setScalar(Math.max(0.01, Math.min(1, (n - 23) * 1.5)) * (1 + Math.sin(raw * Math.PI * 2) * 0.05))

    // qahramonlar: raqs, keyin iliq xayrlashuv
    const end = n >= 23 && n < 31.5
    const k = THREE.MathUtils.smoothstep(n, 23, 24.5) * (1 - THREE.MathUtils.smoothstep(n, 31.5, 33))
    hero.userData.fly = Math.max(0, 1 - n / 3)
    hero.userData.cool = !end
    hero.position.set(S.x - 0.9 * k, S.y, S.z); hero.rotation.set(0, 0, 0)
    love.position.set(S.x + 2.3 - 1.35 * k, S.y, S.z); love.rotation.set(0, 0, 0)
    me.pose(t, false, end ? 'point' : 'dance', 0, n); mate.pose(t, false, end ? 'wave' : 'dance', 0, n)
    heart.visible = arrow.visible = end
    heart.position.set(0, 3.7 + Math.sin(t * 2) * 0.08, 0); heart.scale.setScalar(1 + Math.max(0, Math.sin(raw * Math.PI)) * 0.18)
    arrow.position.set(0, 0.55 + Math.abs(Math.sin(raw * Math.PI)) * 0.25, 1.3)

    // rejissyor kamerasi
    const [from, to, p1, p2, l1, l2] = SHOTS.find((s) => n < s[1])
    const q = THREE.MathUtils.smoothstep((n - from) / (to - from), 0, 1)
    camera.position.set(...p1).lerp(a.set(...p2), q).add(S)
    look.set(...l1).lerp(b2.set(...l2), q).add(S)
    camera.lookAt(look)
  }
  return {
    update,
    start: () => { on = true; last = -1 },
    stop: () => { on = false; sign.visible = bolts.visible = burst.visible = heart.visible = arrow.visible = false; hero.userData.fly = 0; hero.userData.cool = false; hero.rotation.set(0, 0, 0) },
  }
}
