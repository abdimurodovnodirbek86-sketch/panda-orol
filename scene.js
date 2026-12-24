import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const V = THREE.Vector3
const rnd = (a, b) => a + Math.random() * (b - a)
const smooth = THREE.MathUtils.smoothstep
const LAKE = { x: -7, z: 5, r: 4.5 }
const lakeDist = (x, z) => Math.hypot(x - LAKE.x, z - LAKE.z)
const onBridge = (x, z) => Math.abs(z - LAKE.z) < 0.9 && Math.abs(x - LAKE.x) < 5.3
const ground = (x, z) => {
  const hills = (Math.sin(x * 0.55) * Math.cos(z * 0.45) + Math.sin((x + z) * 1.3) * 0.2) * 0.7
  const h = hills * smooth(Math.hypot(x, z), 5, 13)
  return THREE.MathUtils.lerp(-0.9, h, smooth(lakeDist(x, z), LAKE.r - 1, LAKE.r + 1))
}
const bridgeY = (x) => 0.15 + Math.cos(((x - LAKE.x) / 5.3) * Math.PI / 2) * 1.1

export function createWorld(host) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 500)
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.3))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  host.appendChild(renderer.domElement)
  const time = { value: 0 }

  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o })
  const glow = (color, k = 2.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) })
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true
    parent.add(m); return m
  }
  const ball = (r, s = 24) => new THREE.SphereGeometry(r, s, s)
  const cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s)
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)

  // osmon gumbazi
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() } }
  add(ball(300), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,mid,low; varying vec3 p; void main(){ float h=normalize(p).y;
      vec3 c=mix(low,mid,smoothstep(0.,.18,h)); c=mix(c,top,smoothstep(.15,.6,h)); gl_FragColor=vec4(c,1.); }`,
  }))
  scene.fog = new THREE.FogExp2(0xe89aa0, 0.011)

  const hemi = new THREE.HemisphereLight(0xffd9ec, 0x4b5a3a, 1.2)
  const sun = new THREE.DirectionalLight(0xffb066, 3)
  sun.position.set(-18, 20, 12); sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 70 })
  scene.add(hemi, sun)

  // yer relyefi
  const land = new THREE.RingGeometry(0.01, 17, 96, 48).rotateX(-Math.PI / 2)
  const pos = land.attributes.position, cols = [], c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i)
    pos.setY(i, ground(x, z))
    const path = Math.abs(x - Math.sin(z * 0.45)) < 0.9 && z > -6
    c.set(path ? 0xc9a57b : lakeDist(x, z) < LAKE.r + 0.6 ? 0x9a8a62 : 0x5f8f3a).offsetHSL(rnd(-0.02, 0.02), 0, rnd(-0.05, 0.05))
    cols.push(c.r, c.g, c.b)
  }
  land.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  land.computeVertexNormals()
  add(land, std(0xffffff, { vertexColors: true, roughness: 1 })).castShadow = false
  add(new THREE.CylinderGeometry(17, 3, 14, 24, 1, true), std(0x6d5060, { flatShading: true }), 0, -7, 0)

  // maysa, gul, tosh (InstancedMesh)
  const sway = (mat) => {
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = time
      s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.x += sin(uTime*1.8+instanceMatrix[3].x*.6+instanceMatrix[3].z)*.2*position.y;')
    }
    return mat
  }
  const dummy = new THREE.Object3D()
  const scatter = (geo, mat, n, colors, lift) => {
    const m = new THREE.InstancedMesh(geo, mat, n)
    for (let i = 0; i < n; i++) {
      let x, z
      do { x = rnd(-16, 16); z = rnd(-16, 16) }
      while (Math.hypot(x, z) > 16 || lakeDist(x, z) < LAKE.r + 0.4 || Math.abs(x - Math.sin(z * 0.45)) < 1)
      dummy.position.set(x, ground(x, z) + lift, z)
      dummy.rotation.y = rnd(0, 6.3); dummy.scale.setScalar(rnd(0.6, 1.4)); dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, c.set(colors[i % colors.length]))
    }
    m.receiveShadow = true; scene.add(m)
  }
  scatter(new THREE.ConeGeometry(0.05, 0.45, 3).translate(0, 0.22, 0), sway(std(0xffffff)), 4500, [0x6fae3f, 0x8cc44a, 0x4f8f38], 0)
  scatter(new THREE.IcosahedronGeometry(0.08, 0), std(0xffffff, { emissive: 0x332222 }), 500, [0xff7fa8, 0xffe066, 0xffffff, 0xb48cff], 0.25)
  scatter(new THREE.DodecahedronGeometry(0.18, 0), std(0xffffff, { flatShading: true }), 90, [0x8f8792, 0xaaa0a8], 0.05)

  // ko'l suvi
  const water = new THREE.ShaderMaterial({
    transparent: true, uniforms: { t: time, mid: skyU.mid, top: skyU.top },
    vertexShader: `uniform float t; varying vec3 w; void main(){ vec3 p=position; p.y+=sin(p.x*2.+t*1.5)*.04+cos(p.z*3.+t)*.03;
      vec4 q=modelMatrix*vec4(p,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`,
    fragmentShader: `uniform float t; uniform vec3 mid,top; varying vec3 w; void main(){
      float r=sin(w.x*3.+t*1.7+sin(w.z*2.))*sin(w.z*4.-t*1.3);
      vec3 v=normalize(cameraPosition-w); float f=pow(1.-max(v.y,0.),2.);
      vec3 c=mix(vec3(.02,.22,.3),mix(top,mid,.6),.3+f*.6); c+=vec3(1.,.8,.5)*smoothstep(.75,1.,r)*.8;
      gl_FragColor=vec4(c,.9); }`,
  })
  add(new THREE.CircleGeometry(LAKE.r + 0.5, 64).rotateX(-Math.PI / 2), water, LAKE.x, -0.2, LAKE.z).castShadow = false

  const red = std(0xa8231c, { roughness: 0.5 }), gold = std(0xe8b23a, { metalness: 0.7, roughness: 0.3 })
  for (let i = 0; i <= 24; i++) {
    const x = LAKE.x - 5.3 + i * 0.44
    add(box(0.42, 0.12, 1.8), std(0x8a4b30), x, bridgeY(x), LAKE.z)
    if (i % 3 === 0) [-0.95, 0.95].forEach((z) => {
      add(cyl(0.07, 0.07, 0.8), red, x, bridgeY(x) + 0.4, LAKE.z + z)
      add(ball(0.11, 8), gold, x, bridgeY(x) + 0.84, LAKE.z + z)
    })
  }
  for (let i = 0; i < 14; i++) {
    const a = rnd(0, 6.3), r = rnd(1.5, 3.8), x = LAKE.x + Math.cos(a) * r, z = LAKE.z + Math.sin(a) * r
    add(new THREE.CircleGeometry(0.4, 16, 0.3, 5.8).rotateX(-Math.PI / 2), std(0x3f8a4a, { side: 2 }), x, -0.12, z)
    if (i % 2) add(new THREE.ConeGeometry(0.2, 0.25, 8, 1, true).rotateX(Math.PI), std(0xff9ac1, { side: 2, emissive: 0x552233 }), x, 0.02, z)
  }

  // pagoda: qayrilgan tomlar
  const tile = std(0x1f5c58, { roughness: 0.4, metalness: 0.3, side: 2, flatShading: true })
  for (let i = 0; i < 3; i++) {
    const w = 4.6 - i * 1.1, y = i * 2.2, side = w * 0.95
    add(box(side, 1.5, side), std(0x7c2a22), 0, y + 0.75, -9)
    const pts = [[0, 1.3], [0.25, 0.9], [0.55, 0.4], [0.85, 0.1], [1, 0.4]].map(([a, b]) => new THREE.Vector2(a * w, b))
    add(new THREE.LatheGeometry(pts, 4, Math.PI / 4), tile, 0, y + 1.35, -9)
    ;[-1, 1].forEach((s) => {
      add(cyl(0.12, 0.14, 1.5), red, s * side / 2, y + 0.75, -9 + side / 2)
      add(box(side * 0.18, 0.7, 0.06), glow(0xffb84d, 1.8), s * side * 0.22, y + 0.7, -9 + side / 2 + 0.03)
    })
  }
  add(cyl(0.05, 0.25, 1.4), gold, 0, 8, -9)

  // sakura: egri shoxlar va minglab barglar
  const bark = std(0x4a2c28, { roughness: 1 }), tips = []
  const branch = (from, dir, len, r, depth) => {
    const to = from.clone().addScaledVector(dir, len)
    const m = add(cyl(r * 0.65, r, len, 7), bark)
    m.position.copy(from).lerp(to, 0.5); m.quaternion.setFromUnitVectors(new V(0, 1, 0), dir)
    if (depth < 3) tips.push(to)
    if (depth) for (let i = 0; i < 3; i++)
      branch(to, dir.clone().add(new V(rnd(-0.9, 0.9), rnd(-0.2, 0.7), rnd(-0.9, 0.9))).normalize(), len * 0.74, r * 0.62, depth - 1)
  }
  branch(new V(8, ground(8, -5) - 0.2, -5), new V(-0.1, 1, 0.05).normalize(), 3, 0.65, 3)
  const petalGeo = new THREE.CircleGeometry(0.13, 5)
  const petalMat = std(0xffffff, { side: 2, emissive: 0x662538 })
  const leaves = new THREE.InstancedMesh(petalGeo, petalMat, 3500)
  for (let i = 0; i < 3500; i++) {
    dummy.position.copy(tips[i % tips.length]).add(new V().randomDirection().multiplyScalar(rnd(0, 1.1)))
    dummy.rotation.set(rnd(0, 6), rnd(0, 6), 0); dummy.scale.setScalar(rnd(0.8, 1.5)); dummy.updateMatrix()
    leaves.setMatrixAt(i, dummy.matrix); leaves.setColorAt(i, c.set([0xff8fb8, 0xffb7d0, 0xffd9e6][i % 3]))
  }
  leaves.castShadow = true; scene.add(leaves)
  const falling = new THREE.InstancedMesh(petalGeo, petalMat, 220)
  falling.frustumCulled = false; scene.add(falling)
  const drops = Array.from({ length: 220 }, (_, i) => ({ x: i % 2 ? rnd(3, 13) : rnd(-15, 15), y: rnd(0, 9), z: i % 2 ? rnd(-9, 0) : rnd(-15, 15) }))

  // tog' qoyalari va bulutlar
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.3, r = rnd(55, 85), h = rnd(25, 48), x = Math.cos(a) * r, z = Math.sin(a) * r
    const g = cyl(rnd(2, 3.5), rnd(3, 5), h, 9), p = g.attributes.position
    for (let k = 0; k < p.count; k++) {
      const n = 1 + Math.sin(p.getY(k) * 1.7 + Math.atan2(p.getZ(k), p.getX(k)) * 3) * 0.16
      p.setX(k, p.getX(k) * n); p.setZ(k, p.getZ(k) * n)
    }
    add(g, std(0x776a85, { flatShading: true }), x, h / 2 - 26, z).castShadow = false
    add(ball(3.6, 7), std(0x3f6b4a, { flatShading: true }), x, h - 26, z).scale.y = 0.6
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = 64
  const g2 = cv.getContext('2d'), rg = g2.createRadialGradient(32, 32, 2, 32, 32, 32)
  rg.addColorStop(0, '#fff'); rg.addColorStop(1, 'rgba(255,255,255,0)')
  g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64)
  const cloudMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: 0xffd5dc, opacity: 0.5, depthWrite: false })
  const clouds = Array.from({ length: 70 }, () => {
    const s = new THREE.Sprite(cloudMat), a = rnd(0, 6.3), r = rnd(30, 70)
    s.position.set(Math.cos(a) * r, rnd(-12, -3), Math.sin(a) * r); s.scale.set(rnd(12, 26), rnd(4, 8), 1)
    scene.add(s); return s
  })

  // qog'oz fonuslar
  const paper = glow(0xff5a28, 1.6), flames = []
  const lantern = (parent, y) => {
    const g = new THREE.Group(); g.position.y = y; parent.add(g)
    add(ball(0.32, 16), paper, 0, 0, 0, g).scale.y = 1.25
    ;[-0.4, 0.4].forEach((h) => add(cyl(0.17, 0.17, 0.1), gold, 0, h, 0, g))
    add(ball(0.1, 8), glow(0xffe9a0, 5), 0, 0, 0.27, g)
    return g
  }
  ;[[-2.2, 5], [2.2, 1], [-2.2, -4], [2.2, -5]].forEach(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, ground(x, z), z); scene.add(g)
    add(cyl(0.07, 0.1, 1.8), bark, 0, 0.9, 0, g); lantern(g, 2.2)
    const l = new THREE.PointLight(0xff8a3d, 6, 9); l.position.y = 2.2; g.add(l); flames.push(l)
  })

  // oltin chang / tungi qurtlar
  const fp = []
  for (let i = 0; i < 260; i++) fp.push(rnd(-16, 16), rnd(0.4, 6), rnd(-16, 16))
  const flies = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)),
    new THREE.PointsMaterial({ color: new THREE.Color(0xffd36b).multiplyScalar(3), size: 0.09 }))
  scene.add(flies)

  // pingvin
  const hero = new THREE.Group(), body = new THREE.Group()
  hero.add(body); scene.add(hero); hero.position.set(0, 0, 4)
  const navy = std(0x1d2846, { roughness: 0.45 }), white = std(0xfff6ec), orange = std(0xff9d2e, { roughness: 0.5 })
  add(ball(0.65), navy, 0, 0.85, 0, body).scale.y = 1.2
  add(ball(0.55), white, 0, 0.72, 0.17, body).scale.y = 1.15
  add(ball(0.52), navy, 0, 1.55, 0.02, body)
  const eyes = [-0.2, 0.2].map((x) => {
    add(ball(0.19), white, x * 0.85, 1.6, 0.37, body)
    const e = add(ball(0.095, 12), std(0x07070c, { roughness: 0.1 }), x * 0.9, 1.61, 0.54, body)
    add(ball(0.028, 8), glow(0xffffff), 0.03, 0.035, 0.085, e)
    return e
  })
  add(new THREE.ConeGeometry(0.14, 0.3, 16), orange, 0, 1.43, 0.6, body).rotation.x = Math.PI / 2
  add(new THREE.TorusGeometry(0.46, 0.11, 12, 32), red, 0, 1.18, 0.02, body).rotation.x = Math.PI / 2
  const feet = [-0.27, 0.27].map((x) => {
    const f = add(ball(0.2), orange, x, 0.1, 0.18, hero); f.scale.set(1, 0.5, 1.5); return f
  })
  const wings = [-1, 1].map((s) => {
    const w = add(ball(0.26), navy, s * 0.67, 0.9, 0, body); w.scale.set(0.35, 1.7, 0.9); return w
  })

  const controls = new OrbitControls(camera, renderer.domElement)
  Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 6, maxDistance: 22, maxPolarAngle: 1.45 })
  camera.position.set(0, 6, 15); controls.target.set(0, 1.5, 4)

  const composer = new EffectComposer(renderer)
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 0.95)
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass())

  const setNight = (n) => {
    skyU.top.value.set(n ? 0x070a24 : 0x5b4a9e); skyU.mid.value.set(n ? 0x252a62 : 0xf08bb0)
    skyU.low.value.set(n ? 0x4a3a70 : 0xffc36e); scene.fog.color.set(n ? 0x2b2a58 : 0xe89aa0)
    hemi.intensity = n ? 0.45 : 1.2; sun.intensity = n ? 0.8 : 3; sun.color.set(n ? 0x8ea6ff : 0xffb066)
    cloudMat.color.set(n ? 0x525a96 : 0xffd5dc); bloom.strength = n ? 0.9 : 0.45
    flames.forEach((l) => (l.userData.base = n ? 18 : 5))
  }
  setNight(false)

  const input = { x: 0, y: 0 }, fx = []
  let action = null, start = 0, dust = 0
  const clock = new THREE.Clock()
  const puff = (x, y, z, mat, size, life, up) => {
    const m = add(ball(size, 8), mat, x, y, z); m.castShadow = false
    fx.push({ m, life, up })
  }
  const act = (id) => {
    const p = hero.position
    if (id === 'lantern') {
      const g = lantern(scene, p.y + 2.3); g.position.x = p.x; g.position.z = p.z
      fx.push({ m: g, life: 18, up: 1.1 })
    } else if (id === 'heart') {
      for (let i = 0; i < 14; i++) puff(p.x + rnd(-1, 1), p.y + rnd(1.5, 2.8), p.z + rnd(-1, 1), glow(0xff4d86), rnd(0.06, 0.16), 2.5, 1)
    } else { action = id; start = clock.elapsedTime }
  }

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    renderer.setSize(w, h); composer.setSize(w, h)
    camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize); resize()

  const dustMat = std(0xffd0dc, { transparent: true, opacity: 0.7 })
  const before = new V(), delta = new V(), up = new V(0, 1, 0)
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), t = (time.value = clock.elapsedTime)
    const p = hero.position, moving = Math.hypot(input.x, input.y) > 0.1
    before.copy(p)
    if (moving) {
      action = null
      const d = new V(input.x, 0, input.y).applyAxisAngle(up, controls.getAzimuthalAngle())
      const nx = p.x + d.x * 4.5 * dt, nz = p.z + d.z * 4.5 * dt
      const wet = lakeDist(nx, nz) < LAKE.r && !onBridge(nx, nz)
      const temple = Math.abs(nx) < 2.8 && Math.abs(nz + 9) < 2.8
      if (!wet && !temple && Math.hypot(nx, nz) < 16) { p.x = nx; p.z = nz }
      hero.rotation.y = Math.atan2(d.x, d.z)
      if ((dust -= dt) < 0) { dust = 0.12; puff(p.x - d.x * 0.5, p.y + 0.15, p.z - d.z * 0.5, dustMat, 0.07, 0.7, 0.5) }
    }
    p.y = onBridge(p.x, p.z) ? bridgeY(p.x) + 0.06 : ground(p.x, p.z)
    delta.subVectors(p, before); camera.position.add(delta); controls.target.add(delta); controls.update()

    body.position.y = 0; body.rotation.set(0, 0, moving ? Math.sin(t * 11) * 0.16 : 0)
    body.scale.y = 1 + Math.sin(t * 2.5) * 0.012
    feet.forEach((f, i) => (f.position.y = 0.1 + (moving ? Math.max(0, Math.sin(t * 11 + i * Math.PI)) * 0.2 : 0)))
    eyes.forEach((e) => (e.scale.y = t % 3.5 < 0.12 ? 0.1 : 1))
    const flap = moving ? 0.3 + Math.sin(t * 11) * 0.3 : 0.22
    wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * flap))
    const k = t - start
    if (action === 'jump') { const q = Math.min(k, 1); body.position.y = Math.sin(q * Math.PI) * 2; body.rotation.y = q * Math.PI * 2 }
    if (action === 'bow') body.rotation.x = Math.sin(Math.min(k / 1.6, 1) * Math.PI) * 0.75
    if (action === 'meditate') body.position.y = 0.8 + Math.sin(t * 2) * 0.15
    if (action === 'dance') {
      body.rotation.y = t * 4; body.position.y = Math.abs(Math.sin(t * 6)) * 0.4
      wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (1.5 + Math.sin(t * 8) * 0.6)))
    }
    drops.forEach((q, i) => {
      q.y -= dt * 0.7; if (q.y < 0) q.y = 9
      dummy.position.set(q.x + Math.sin(t + i), q.y, q.z); dummy.rotation.set(t + i, t * 0.7, 0)
      dummy.scale.setScalar(1); dummy.updateMatrix(); falling.setMatrixAt(i, dummy.matrix)
    })
    falling.instanceMatrix.needsUpdate = true
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.life -= dt; f.m.position.y += f.up * dt
      if (f.life < 0) { scene.remove(f.m); fx.splice(i, 1) }
    }
    flames.forEach((l, i) => (l.intensity = l.userData.base * (1 + Math.sin(t * 13 + i * 2) * 0.12)))
    flies.position.y = Math.sin(t * 0.7) * 0.3; flies.rotation.y = t * 0.02
    clouds.forEach((s, i) => (s.position.x += Math.sin(t * 0.05 + i) * dt * 0.4))
    composer.render()
  })

  return {
    act, setNight,
    move: (x, y) => { input.x = x; input.y = y },
    dispose: () => {
      renderer.setAnimationLoop(null); removeEventListener('resize', resize)
      controls.dispose(); renderer.dispose(); renderer.domElement.remove()
    },
  }
}
