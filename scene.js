import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

import { addZones, DOOR, TEA, PIER, ONSEN, HOME_Y, HILL, SWING, FIRE, SKY, HOUSES } from './world.js'
import { createBeat } from './music.js'
import { createStage, STAGE } from './stage.js'
import { createHero } from './hero.js'
import { createShow } from './show.js'
import { createEpisode } from './dragon.js'
import { createCinema } from './cinema.js'
import { createEpisode as createEpisode2 } from './dragon2.js'
const V = THREE.Vector3
const rnd = (a, b) => a + Math.random() * (b - a)
const smooth = THREE.MathUtils.smoothstep
const LAKE = { x: -7, z: 5, r: 4.5 }
const lakeDist = (x, z) => Math.hypot(x - LAKE.x, z - LAKE.z)
const onBridge = (x, z) => Math.abs(z - LAKE.z) < 0.9 && Math.abs(x - LAKE.x) < 5.3
const stageDist = (x, z) => Math.hypot(x - STAGE[0], z - STAGE[1])
const ground = (x, z) => {
  if (stageDist(x, z) < 8.4) return 0.5
  const hills = (Math.sin(x * 0.55) * Math.cos(z * 0.45) + Math.sin((x + z) * 1.3) * 0.2) * 0.7
  const r = Math.hypot(x, z)
  let h = hills * smooth(r, 5, 11)
  h = THREE.MathUtils.lerp(h, 0.1, smooth(r, 118, 124))
  for (const [a, b] of [ONSEN, TEA]) h *= smooth(Math.hypot(x - a, z - b), 4, 7)
  h += 14 * (1 - smooth(Math.hypot(x - 70, z + 60), 8, 30))
  h = THREE.MathUtils.lerp(h, -2.6, smooth(r, 126, 136))
  h *= smooth(stageDist(x, z), 9, 15)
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
  scene.fog = new THREE.FogExp2(0xe89aa0, 0.0022)

  const hemi = new THREE.HemisphereLight(0xffd9ec, 0x4b5a3a, 1.2)
  const sun = new THREE.DirectionalLight(0xffb066, 3)
  sun.position.set(-18, 20, 12); sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 70 })
  scene.add(hemi, sun)

  // yer, sohil va cheksiz dengiz
  const land = new THREE.RingGeometry(0.01, 145, 220, 130).rotateX(-Math.PI / 2)
  const pos = land.attributes.position, cols = [], c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z)
    pos.setY(i, ground(x, z))
    c.set(r > 122 + Math.sin(x + z) * 0.5 ? 0xe8cf98 : lakeDist(x, z) < LAKE.r + 0.6 ? 0x9a8a62 : 0x5f8f3a).offsetHSL(rnd(-0.02, 0.02), 0, rnd(-0.04, 0.04))
    cols.push(c.r, c.g, c.b)
  }
  land.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  land.computeVertexNormals()
  add(land, std(0xffffff, { vertexColors: true, roughness: 1 })).castShadow = false
  const sea = new THREE.ShaderMaterial({
    transparent: true, uniforms: { t: time, low: skyU.low, mid: skyU.mid },
    vertexShader: 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
    fragmentShader: `uniform float t; uniform vec3 low,mid; varying vec3 w; void main(){
      float d=length(w.xz), a=atan(w.z,w.x);
      float wave=sin(w.x*.9+t+sin(w.z*.5))*sin(w.z*1.1-t*.8);
      vec3 v=normalize(cameraPosition-w); float f=pow(1.-max(v.y,0.),4.);
      vec3 c=mix(vec3(.01,.3,.36),vec3(.08,.55,.55),smoothstep(145.,129.,d));
      c=mix(c,mid,f*.6)+vec3(1.,.85,.6)*smoothstep(.8,1.,wave)*.25;
      float foam=smoothstep(.55,1.,sin(d*3.5+t*2.+sin(a*14.)))*smoothstep(134.,131.2,d);
      foam=max(foam,smoothstep(131.6+sin(a*9.+t)*.3,130.8,d));
      c=mix(c,vec3(.9,.95,.95),foam);
      c=mix(c,low,smoothstep(230.,295.,d));
      gl_FragColor=vec4(c,.93); }`,
  })
  add(new THREE.CircleGeometry(295, 96).rotateX(-Math.PI / 2), sea, 0, -1.2, 0).castShadow = false
  for (let i = 0; i < 130; i++) {
    const a = rnd(0, 6.3), r = rnd(129, 133)
    const m = add(new THREE.DodecahedronGeometry(rnd(0.3, 1.1), 0), std(0x8d8288, { flatShading: true }), Math.cos(a) * r, -0.9, Math.sin(a) * r)
    m.scale.y = 0.65; m.rotation.set(rnd(0, 3), rnd(0, 3), 0)
  }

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
  const patches = [], S = 56
  const scatter = (geo, mat, n, colors, lift) => {
    const m = new THREE.InstancedMesh(geo, mat, n)
    const base = Array.from({ length: n }, () => [rnd(0, S), rnd(0, S), rnd(0, 6.3), rnd(0.6, 1.4)])
    for (let i = 0; i < n; i++) m.setColorAt(i, c.set(colors[i % colors.length]))
    m.receiveShadow = true; m.frustumCulled = false; scene.add(m)
    patches.push((cx, cz) => {
      base.forEach(([bx, bz, a, k], i) => {
        const x = bx + Math.round((cx - bx) / S) * S, z = bz + Math.round((cz - bz) / S) * S
        const hide = stageDist(x, z) < 9 || Math.hypot(x, z) > 120 || lakeDist(x, z) < LAKE.r + 0.4 || [ONSEN, TEA, ...HOUSES.map((h) => [h[1], h[2]])].some(([a, b]) => Math.hypot(x - a, z - b) < 4)
        dummy.position.set(x, ground(x, z) + lift, z); dummy.rotation.set(0, a, 0); dummy.scale.setScalar(hide ? 0 : k); dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix)
      })
      m.instanceMatrix.needsUpdate = true
    })
  }
  scatter(new THREE.ConeGeometry(0.05, 0.45, 3).translate(0, 0.22, 0), sway(std(0xffffff)), 10000, [0x6fae3f, 0x8cc44a, 0x4f8f38], 0)
  scatter(new THREE.IcosahedronGeometry(0.08, 0), std(0xffffff, { emissive: 0x332222 }), 1200, [0xff7fa8, 0xffe066, 0xffffff, 0xb48cff], 0.25)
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

  // pagoda: burchagi qayrilgan cherepitsa tomlar
  const tc = document.createElement('canvas'); tc.width = tc.height = 32
  const tg = tc.getContext('2d')
  tg.fillStyle = '#2b7a6e'; tg.fillRect(0, 0, 32, 32)
  tg.fillStyle = '#123c3a'; tg.fillRect(0, 0, 9, 32); tg.fillRect(0, 28, 32, 4)
  const tiles = new THREE.CanvasTexture(tc)
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(56, 6); tiles.colorSpace = THREE.SRGBColorSpace
  const tile = std(0xffffff, { map: tiles, side: 2, roughness: 0.4, metalness: 0.2 })
  const edge = (u) => { const a = u * Math.PI * 2 + Math.PI / 4, x = Math.cos(a), z = Math.sin(a), m = Math.max(Math.abs(x), Math.abs(z)); return [x / m, z / m] }
  const roofPoint = (u, t, w) => {
    const [x, z] = edge(u), k = Math.pow(Math.abs(x * z), 5)
    const r = w * t * (1 + k * t * t * 0.18)
    return new V(x * r, 1.4 * Math.pow(1 - t, 1.7) + k * Math.pow(t, 4) * w * 0.32, z * r)
  }
  for (let i = 0; i < 3; i++) {
    const hw = 3.4 - i * 0.8, y = i * 2.3, side = hw * 1.35
    add(box(side, 1.6, side), std(0x8a2b22), 0, y + 0.8, -9)
    const g = new THREE.PlaneGeometry(1, 1, 64, 10), p = g.attributes.position, uv = g.attributes.uv
    for (let k = 0; k < p.count; k++) {
      const q = roofPoint(uv.getX(k), 1 - uv.getY(k) * 0.94, hw)
      p.setXYZ(k, q.x, q.y, q.z)
    }
    g.computeVertexNormals()
    add(g, tile, 0, y + 1.45, -9)
    for (let k = 0; k < 4; k++) {
      const ridge = [0.08, 0.35, 0.65, 0.85, 1].map((t) => roofPoint(k / 4, t, hw))
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ridge), 16, 0.08, 6), gold, 0, y + 1.5, -9)
    }
    ;[-1, 1].forEach((d) => {
      add(cyl(0.12, 0.14, 1.6), red, d * side / 2, y + 0.8, -9 + side / 2)
      add(box(side * 0.2, 0.75, 0.06), glow(0xffb84d, 1.8), d * side * 0.22, y + 0.75, -9 + side / 2 + 0.03)
    })
  }
  add(cyl(0.04, 0.25, 1.6), gold, 0, 7.4, -9)

  const curvedRoof = (x, y, z, hw) => {
    const g = new THREE.PlaneGeometry(1, 1, 48, 8), p = g.attributes.position, uv = g.attributes.uv
    for (let k = 0; k < p.count; k++) { const q = roofPoint(uv.getX(k), 1 - uv.getY(k) * 0.94, hw); p.setXYZ(k, q.x, q.y, q.z) }
    g.computeVertexNormals(); add(g, tile, x, y, z)
    for (let k = 0; k < 4; k++) {
      const ridge = [0.08, 0.4, 0.75, 1].map((t) => roofPoint(k / 4, t, hw))
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ridge), 12, 0.09, 6), gold, x, y + 0.05, z)
    }
    add(ball(0.25, 10), gold, x, y + 1.45, z)
  }

  // tosh yo'lak, bambuk, butalar
  for (let z = 14; z > -6; z -= 1.05) {
    const x = Math.sin(z * 0.45) + rnd(-0.15, 0.15)
    const m = add(cyl(rnd(0.45, 0.65), 0.6, 0.12, 7), std(0xb9b0a8, { flatShading: true }), x, ground(x, z) + 0.04, z)
    m.rotation.y = rnd(0, 6); m.scale.z = rnd(0.65, 0.9)
  }
  const cane = std(0x6da843, { roughness: 0.5 }), blade = std(0x86c455, { side: 2 })
  for (let i = 0; i < 55; i++) {
    const a = rnd(3.25, 4.1), r = rnd(10, 15), h = rnd(3.5, 6.5), x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z)
    add(cyl(0.08, 0.11, h, 6), cane, x, y + h / 2, z)
    for (let k = 0; k < 4; k++) {
      const l = add(new THREE.CircleGeometry(0.45, 5), blade, x + rnd(-0.4, 0.4), y + h - k * 0.45, z + rnd(-0.4, 0.4))
      l.scale.y = 0.22; l.rotation.set(rnd(-1, 1), rnd(0, 6), rnd(-0.6, 0.6)); l.castShadow = false
    }
  }
  const leafy = std(0xffffff)
  scatter(new THREE.IcosahedronGeometry(0.45, 1), leafy, 70, [0x3f7f3a, 0x55953f], 0.2)
  scatter(new THREE.IcosahedronGeometry(0.14, 0).translate(0, 0.45, 0), leafy, 140, [0xff8fb8, 0xfff1a8], 0.2)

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
  branch(new V(HILL[0], ground(...HILL) - 0.3, HILL[1]), new V(0.05, 1, 0).normalize(), 6, 1.4, 3)
  const petalGeo = new THREE.CircleGeometry(0.13, 5)
  const petalMat = std(0xffffff, { side: 2, emissive: 0x662538 })
  const leaves = new THREE.InstancedMesh(petalGeo, petalMat, 6500)
  for (let i = 0; i < 6500; i++) {
    dummy.position.copy(tips[i % tips.length]).add(new V().randomDirection().multiplyScalar(rnd(0, 1.1)))
    dummy.rotation.set(rnd(0, 6), rnd(0, 6), 0); dummy.scale.setScalar(rnd(0.8, 1.5)); dummy.updateMatrix()
    leaves.setMatrixAt(i, dummy.matrix); leaves.setColorAt(i, c.set([0xff8fb8, 0xffb7d0, 0xffd9e6][i % 3]))
  }
  leaves.castShadow = true; scene.add(leaves)
  const falling = new THREE.InstancedMesh(petalGeo, petalMat, 220)
  falling.frustumCulled = false; scene.add(falling)
  const drops = Array.from({ length: 220 }, (_, i) => ({ x: i % 2 ? rnd(3, 13) : rnd(-15, 15), y: rnd(0, 9), z: i % 2 ? rnd(-9, 0) : rnd(-15, 15) }))

  // qoyali cho'qqilar, daraxtlar, qushlar
  const rock = std(0xffffff, { vertexColors: true, flatShading: true, roughness: 1, fog: false })
  const pines = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.6, 6), std(0x2f6247, { flatShading: true }), 280)
  let n = 0
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.3 + rnd(-0.1, 0.1), r = rnd(175, 235), h = rnd(45, 90), x = Math.cos(a) * r, z = Math.sin(a) * r
    const w = rnd(8, 14), g = new THREE.CylinderGeometry(w * 0.55, w, h, 14, 18).toNonIndexed(), p = g.attributes.position, col = []
    for (let k = 0; k < p.count; k++) {
      const px = p.getX(k), py = p.getY(k), pz = p.getZ(k), an = Math.atan2(pz, px)
      const q = 1 + Math.sin(an * 3 + py * 0.35 + i) * 0.22 + Math.sin(an * 7 - py * 1.3) * 0.12 + Math.sin(py * 2.3 + i) * 0.07
      p.setXYZ(k, px * q, py + Math.sin(an * 5 + i) * 0.8, pz * q)
      c.set(py > h * 0.36 ? 0x4f7a4c : 0x857787).offsetHSL(0, 0, Math.sin(py * 1.7 + an * 2) * 0.06)
      col.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
    add(g, rock, x, h / 2 - 10, z).castShadow = false
    for (let k = 0; k < 14; k++) {
      dummy.position.set(x + rnd(-w, w) * 0.25, h - 9.4 + rnd(-0.3, 0.3), z + rnd(-w, w) * 0.25)
      dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(rnd(0.6, 1.4)); dummy.updateMatrix(); pines.setMatrixAt(n++, dummy.matrix)
    }
  }
  scene.add(pines)
  const wingGeo = new THREE.BufferGeometry().setFromPoints([new V(0, 0, 0.3), new V(1.2, 0, -0.2), new V(0, 0, -0.1)])
  const birds = Array.from({ length: 18 }, (_, i) => {
    const g = new THREE.Group(); scene.add(g)
    const wings = [1, -1].map((d) => { const m = new THREE.Mesh(wingGeo, new THREE.MeshBasicMaterial({ color: 0xf6f1ea, side: 2 })); m.scale.x = d; g.add(m); return m })
    return { g, wings, r: 32 + i * 1.8, o: i * 0.16, y: 16 + (i % 3) * 1.5 }
  })
  const cv = document.createElement('canvas'); cv.width = cv.height = 64
  const g2 = cv.getContext('2d'), rg = g2.createRadialGradient(32, 32, 2, 32, 32, 32)
  rg.addColorStop(0, '#fff'); rg.addColorStop(1, 'rgba(255,255,255,0)')
  g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64)
  const cloudMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: 0xffd5dc, opacity: 0.5, depthWrite: false })
  const clouds = Array.from({ length: 70 }, () => {
    const s = new THREE.Sprite(cloudMat), a = rnd(0, 6.3), r = rnd(30, 70)
    s.position.set(Math.cos(a) * r * 3, rnd(10, 35), Math.sin(a) * r * 3); s.scale.set(rnd(12, 26), rnd(4, 8), 1)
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

  // o'zimizning panda juftligi
  const black = std(0x1c1a22, { roughness: 0.9 }), fur = std(0xfff8ee, { roughness: 0.95 })
  const panda = (girl) => {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); scene.add(root)
    const cloth = std(girl ? 0xe8505b : 0x3b4db8, { side: 2, roughness: 0.7 })
    const oval = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = body) => { const m = add(ball(r, 20), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m }
    oval(0.68, fur, 0, 0.95, 0, 1.05, 1, 0.92)
    oval(0.69, black, 0, 1.2, -0.03, 1.06, 0.42, 0.93)
    oval(0.56, fur, 0, 1.91, 0.04, 1.1, 0.95, 1)
    // o'z libosimiz: o'g'il bolaga ko'k kamzul, qizga marjon rang ko'ylak
    const robe = girl ? new THREE.CylinderGeometry(0.6, 0.86, 1.05, 32, 1, true) : new THREE.CylinderGeometry(0.62, 0.76, 0.9, 32, 1, true, 0.5, Math.PI * 2 - 1)
    add(robe, cloth, 0, girl ? 0.85 : 0.95, 0, body).scale.z = 0.94
    add(new THREE.TorusGeometry(girl ? 0.84 : 0.75, 0.035, 8, 40, girl ? Math.PI * 2 : Math.PI * 2 - 1), gold, 0, girl ? 0.34 : 0.51, 0, body).rotation.set(Math.PI / 2, 0, girl ? 0 : Math.PI / 2 + 0.5)
    if (!girl) for (const d of [-1, 1]) for (const h of [0.8, 1.1]) oval(0.05, gold, d * 0.34, h, 0.63)
    if (girl) for (const d of [-1, 1]) for (let k = 0; k < 3; k++) add(box(0.018, 0.1, 0.018), black, d * (0.2 + k * 0.05), 2.09 - k * 0.015, 0.6, body).rotation.z = -d * (0.3 + k * 0.3)
    add(new THREE.TorusGeometry(0.43, 0.09, 10, 28), cloth, 0, 1.49, 0.03, body).rotation.x = Math.PI / 2
    const ears = []
    const eyes = [-1, 1].map((d) => {
      ears.push(oval(0.2, black, d * 0.43, 2.37, 0))
      oval(0.17, black, d * 0.23, 1.96, 0.49, 0.85, 1.2, 0.5).rotation.z = d * 0.6
      const e = oval(0.07, std(0x3a2014, { roughness: 0.1 }), d * 0.22, 1.99, 0.59)
      oval(0.022, glow(0xffffff), 0.02, 0.025, 0.06, 1, 1, 1, e)
      return e
    })
    oval(0.2, fur, 0, 1.76, 0.5, 1.2, 0.85, 0.8)
    oval(0.07, black, 0, 1.83, 0.67, 1.3, 0.9, 1)
    add(new THREE.TorusGeometry(0.09, 0.015, 6, 16, Math.PI), black, 0, 1.73, 0.66, body).rotation.z = Math.PI
    if (girl) { for (let i = 0; i < 5; i++) oval(0.07, cloth, 0.45 + Math.cos(i * 1.26) * 0.09, 2.45 + Math.sin(i * 1.26) * 0.09, 0.2); oval(0.05, gold, 0.45, 2.45, 0.24) }
    else add(new THREE.ConeGeometry(0.55, 0.22, 24), std(0xd9b36a), 0, 1.35, -0.68, body).rotation.x = -1.35
    // ko'zoynak va keng tabassum (faqat raqsda)
    const cool = new THREE.Group(); body.add(cool); cool.visible = false
    const lens = std(0x05050a, { roughness: 0.05, metalness: 0.8 })
    for (const d of [-1, 1]) { oval(0.15, lens, d * 0.22, 2.0, 0.69, 1.15, 0.75, 0.25, cool); add(box(0.04, 0.04, 0.45), lens, d * 0.41, 2.02, 0.48, cool).rotation.y = -d * 0.35 }
    add(box(0.16, 0.035, 0.035), lens, 0, 2.03, 0.71, cool)
    add(new THREE.CircleGeometry(0.11, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7a1020 }), 0, 1.735, 0.678, cool)
    const limb = (x, y, len, r, parent) => {
      const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g)
      add(new THREE.CapsuleGeometry(r, len, 6, 12), black, 0, -len / 2, 0, g); return g
    }
    const arms = [-1, 1].map((d) => limb(d * 0.64, 1.34, 0.5, 0.18, body))
    const legs = [-1, 1].map((d) => limb(d * 0.32, 0.55, 0.3, 0.22, body))
    const silver = std(0xdfe6f2, { metalness: 0.6, roughness: 0.35 }), jade = std(0x35c48a, { roughness: 0.2, emissive: 0x0c3a28 })
    arms.forEach((a) => {
      oval(0.2, black, 0, -0.66, 0, 1, 1, 1, a)
      add(new THREE.CylinderGeometry(0.215, 0.23, 0.2, 20, 1, true), cloth, 0, -0.34, 0, a)
      add(new THREE.TorusGeometry(0.23, 0.025, 8, 24), silver, 0, -0.44, 0, a).rotation.x = Math.PI / 2
    })
    if (!girl) {
      // uzun keng to'q ko'k shim, kumush yoqa va nefrit tumor
      const navy = std(0x222a66, { side: 2, roughness: 0.75 })
      legs.forEach((l) => {
        add(new THREE.CylinderGeometry(0.25, 0.32, 0.48, 24, 1, true), navy, 0, -0.2, 0, l)
        add(new THREE.TorusGeometry(0.31, 0.028, 8, 28), silver, 0, -0.42, 0, l).rotation.x = Math.PI / 2
      })
      for (const d of [-1, 1]) add(box(0.09, 0.62, 0.04), silver, d * 0.3, 1.14, 0.65, body).rotation.z = -d * 0.28
      add(new THREE.TorusGeometry(0.11, 0.04, 12, 24), jade, 0, 1.22, 0.74, body)
    } else {
      // qizil-pushti ipak belbog' va uchlari
      const silk = std(0xc2185b, { roughness: 0.35, metalness: 0.2 })
      add(new THREE.CylinderGeometry(0.71, 0.74, 0.22, 32, 1, true), silk, 0, 0.82, 0, body).scale.z = 0.95
      for (const d of [-1, 1]) add(box(0.13, 0.55, 0.04), silk, d * 0.12, 0.5, 0.76, body).rotation.z = d * 0.2
      oval(0.11, silk, 0, 0.82, 0.71, 1.3, 1, 0.6)
    }
    const pose = (t, moving, act, k, b = 0) => {
      body.position.x = 0; cool.visible = act === 'dance'
      body.position.y = moving ? Math.abs(Math.sin(t * 8)) * 0.1 : 0
      body.rotation.set(0, 0, moving ? Math.sin(t * 8) * 0.15 : 0)
      body.scale.y = 1 + Math.sin(t * 2.2) * 0.012
      arms.forEach((a, i) => a.rotation.set(moving ? Math.sin(t * 8 + i * Math.PI) * 0.6 : 0, 0, (i ? 1 : -1) * 0.35))
      legs.forEach((l, i) => l.rotation.set(moving ? Math.sin(t * 8 + i * Math.PI) * -0.7 : 0, 0, 0))
      eyes.forEach((e) => e.scale.set(1, t % 3.7 < 0.12 ? 0.1 : 1, 1))
      if (act === 'jump' && k < 1.1) {
        const q = Math.sin((k / 1.1) * Math.PI)
        body.position.y = q * 2; body.rotation.x = -q * 0.6; legs[1].rotation.x = -q * 2; legs[0].rotation.x = q * 0.7
        arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (0.35 + q * 1.3)))
      }
      if (act === 'bow') {
        const q = Math.sin(Math.min(k / 1.8, 1) * Math.PI)
        body.rotation.x = q * 0.65; arms.forEach((a, i) => a.rotation.set(-q * 1.4, 0, (i ? -1 : 1) * q * 0.75))
      }
      if (act === 'meditate') {
        body.position.y = -0.24 + Math.sin(t * 2) * 0.02
        legs.forEach((l, i) => l.rotation.set(-1.45, (i ? 1 : -1) * 0.8, 0)); arms.forEach((a, i) => a.rotation.set(-0.9, 0, (i ? -1 : 1) * 0.3))
      }
      if (act === 'sit') {
        body.position.y = -0.2
        legs.forEach((l) => l.rotation.set(-1.5, 0, 0)); arms[1].rotation.set(-1.1 - Math.max(0, Math.sin(t * 2)) * 0.9, 0, -0.2)
      }
      if (act === 'lift') { arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * 2.75)) }
      if (act === 'wave') {
        body.rotation.z = 0.1; body.position.y = Math.abs(Math.sin(t * 4)) * 0.05
        eyes.forEach((e) => e.scale.multiplyScalar(1.35))
        arms[0].rotation.set(0, 0, -2.4 - Math.sin(t * 8) * 0.35); arms[1].rotation.set(-0.9, 0, 0.1)
      }
      if (act === 'stance') {
        body.position.y = -0.14 + Math.sin(t * 3) * 0.03; body.rotation.y = 0.35
        legs.forEach((l, i) => l.rotation.set(i ? -0.5 : 0.2, 0, (i ? 1 : -1) * 0.55))
        arms[0].rotation.set(0, 0, -2.6); arms[1].rotation.set(-1.45, 0, 0.15)
      }
      if (act === 'dance') {
        // o'zimizning "Bambuk to'lqini" raqsi: to'lqin, mushtlar va aylanish
        const bounce = Math.abs(Math.sin(b * Math.PI)), part = Math.floor(b / 8) % 3
        const sway = Math.sin(b * Math.PI / 2)
        body.position.y = bounce * 0.18 - 0.06
        legs.forEach((l, i) => l.rotation.set(0, 0, (i ? 1 : -1) * 0.22))
        if (part === 0) {
          body.position.x = sway * 0.25; body.rotation.set(0, 0, -sway * 0.2)
          arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * (1.6 + Math.sin(b * Math.PI + i * Math.PI) * 0.6)))
        } else if (part === 1) {
          body.rotation.set(0.1, sway * 0.5, 0)
          const up2 = Math.floor(b) % 2
          arms.forEach((a, i) => a.rotation.set(i === up2 ? -2.6 : -0.5, 0, (i ? 1 : -1) * 0.4))
          legs[up2].rotation.x = -bounce * 0.6
        } else {
          body.rotation.set(0, (b % 8) / 8 * Math.PI * 2, 0)
          arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * 1.5))
        }
      }
    }
    return { root, pose, arms, eyes, ears, body }
  }
  const me = createHero({ scene, add, std, glow }), love = panda(true), hero = me.root
  hero.position.set(0, 0, 4); love.root.position.set(1.7, 0, 4)

  const zones = addZones({ curvedRoof, scene, add, std, glow, ball, cyl, box, ground, lantern, gold, red, cloudTex: cloudMat.map })
  const stage = createStage({ scene, add, std, glow, box, cyl, ball, colliders: zones.colliders })
  renderer.toneMappingExposure = 1.15; renderer.domElement.style.filter = 'saturate(1.3) contrast(1.08)'
  const npcs = { near: () => null, update: () => {} } // qahramonlar vaqtincha o'chirilgan
  const controls = new OrbitControls(camera, renderer.domElement)
  Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 6, maxDistance: 30, maxPolarAngle: 1.45 })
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
  let onTalk = () => {}, back = null, swinging = false, grassAt = null, inside = false, riding = false, context = '', onContext = () => {}
  const near = ([x, z], d) => Math.hypot(hero.position.x - x, hero.position.z - z) < d
  const find = () => {
    const p = hero.position
    if (riding) return 'Qayiqdan tushish'
    if (swinging) return 'Arg‘imchoqdan tushish'
    if (inside) return p.z > 3 ? 'Uydan chiqish' : Math.hypot(p.x, p.z) < 2.8 ? 'Choy ichish' : ''
    if (npcs.near(p)) return 'Gaplashish'
    return near(DOOR, 1.8) || HOUSES.some(([, x, z]) => near([x, z + 3.2], 1.6)) ? 'Uyga kirish' : near(SWING, 2.5) ? 'Arg‘imchoqda uchish' : near(FIRE, 2.8) ? 'Gulxanda isinish' : near(SKY, 2.5) ? 'Osmonga fonus uchirish' : near(TEA, 2.8) ? 'Choy ichish' : near(PIER, 3.5) ? 'Qayiqqa minish' : ''
  }
  const teleport = (x, y, z) => {
    const d = new V(x, y, z).sub(hero.position)
    hero.position.add(d); love.root.position.set(x + 1.3, y, z); camera.position.add(d); controls.target.add(d)
  }
  const use = () => {
    const c = find()
    if (c === 'Gaplashish') { const { name, face, lines } = npcs.near(hero.position); action = 'bow'; start = clock.elapsedTime; onTalk({ name, face, lines }) }
    if (c === 'Uyga kirish') { const house = HOUSES.find(([, x, z]) => near([x, z + 3.2], 1.6)); back = hero.position.clone(); zones.setRoom(house ? house[0] : 'temple'); inside = true; controls.enabled = false; teleport(0, HOME_Y, 3); camera.position.set(0, HOME_Y + 9, 13); controls.target.set(0, HOME_Y + 1, -0.5) }
    if (c === 'Uydan chiqish') { inside = false; controls.enabled = true; teleport(back.x, back.y, back.z); camera.position.set(back.x, back.y + 6, back.z + 12); controls.target.set(back.x, back.y + 1.5, back.z) }
    if (c === 'Choy ichish') { action = 'sit'; start = clock.elapsedTime; hero.rotation.y = Math.atan2((inside ? 0 : TEA[0]) - hero.position.x, (inside ? 0 : TEA[1]) - hero.position.z) }
    if (c === 'Arg‘imchoqda uchish') { swinging = true; action = 'sit' }
    if (c === 'Arg‘imchoqdan tushish') { swinging = false; action = null; zones.swing.rotation.x = 0; teleport(SWING[0], ground(...SWING), SWING[1] + 2) }
    if (c === 'Gulxanda isinish') { action = 'sit'; hero.rotation.y = Math.atan2(FIRE[0] - hero.position.x, FIRE[1] - hero.position.z) }
    if (c === 'Osmonga fonus uchirish') for (let i = 0; i < 8; i++) { const g = lantern(scene, hero.position.y + rnd(1, 4)); g.position.x = SKY[0] + rnd(-4, 4); g.position.z = SKY[1] + rnd(-4, 4); fx.push({ m: g, life: 16, up: rnd(0.8, 1.6) }) }
    if (c === 'Qayiqqa minish') { riding = true; action = 'sit' }
    if (c === 'Qayiqdan tushish') { riding = false; action = null; teleport(0, 0.25, 128) }
  }
  const solid = (x, z) => {
    for (const [cx, cz, cr] of zones.colliders) {
      const d = Math.hypot(x - cx, z - cz)
      if (d < cr + 0.55 && d > 0) { x = cx + (x - cx) / d * (cr + 0.55); z = cz + (z - cz) / d * (cr + 0.55) }
    }
    for (const [bx, bz, w, h] of zones.walls) {
      const dx = x - bx, dz = z - bz, ox = w + 0.55 - Math.abs(dx), oz = h + 0.55 - Math.abs(dz)
      if (ox > 0 && oz > 0) { if (ox < oz) x += Math.sign(dx) * ox; else z += Math.sign(dz) * oz }
    }
    return [x, z]
  }
  const beat = createBeat(), shot = new V(), want3 = new V(), aim = new V()
  let glowWas = 0, lastBeat = -1
  const disco = new THREE.PointLight(0xff00ff, 0, 14); scene.add(disco)
  const sparks = Array.from({ length: 6 }, () => {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(240), 3))
    const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, transparent: true, fog: false }))
    m.visible = false; m.frustumCulled = false; scene.add(m)
    return { m, v: Array.from({ length: 80 }, () => new V().randomDirection().multiplyScalar(rnd(3, 5))), age: 9 }
  })
  const show = (t, dt, p) => {
    sparks.forEach((f) => {
      f.age += dt; f.m.visible = f.age < 1.6
      if (!f.m.visible) return
      const a = f.m.geometry.attributes.position, k = 1 - Math.exp(-f.age * 2)
      f.v.forEach((v, i) => a.setXYZ(i, v.x * k, v.y * k - f.age * f.age * 0.6, v.z * k))
      a.needsUpdate = true; f.m.material.opacity = 1 - f.age / 1.6
    })
    if (action !== 'dance') {
      if (beat.on) {
        beat.stop(); disco.intensity = 0; paper.color.set(0xff5a28).multiplyScalar(1.6); bloom.strength = glowWas
        controls.enabled = !inside; controls.target.set(p.x, p.y + 1.5, p.z); camera.position.copy(controls.target).add(shot)
        if (inside) camera.lookAt(controls.target)
      }
      return
    }
    controls.enabled = false
    const b = beat.beat(), n = Math.floor(b)
    if (n !== lastBeat) {
      lastBeat = n
      const hue = (n * 0.17) % 1
      disco.color.setHSL(hue, 1, 0.55); paper.color.setHSL(hue, 1, 0.55).multiplyScalar(1.8)
      if (n % 2 === 0 && !inside) {
        const f = sparks[(n / 2) % 6]; f.age = 0
        f.m.material.color.setHSL(hue, 1, 0.6).multiplyScalar(2)
        f.m.position.set(p.x + rnd(-9, 9), p.y + rnd(5, 9), p.z + rnd(-9, 2))
      }
    }
    disco.position.set(p.x, p.y + 3.5, p.z + 1); disco.intensity = 12 + 25 * (1 - (b % 1))
    bloom.strength = 0.5 + 0.35 * (1 - (b % 1))
    // avtomatik rejissyor: radius, balandlik, nishon balandligi
    // 8 zarblik kadrlar: pastki burchak, 360 aylanish, yaqin plan, keng plan
    const cut = Math.floor(b / 8) % 4, yaw = hero.rotation.y
    const [r, h, look] = [[6.5, 0.7, 1.8], [7.5, 3, 1.5], [3.6, 2.1, 1.9], [14, 7, 1.2]][cut]
    const ang = yaw + [0.7 - (b % 8) * 0.05, ((b % 8) / 8) * Math.PI * 2, Math.sin(t) * 0.15, Math.sin(t * 0.3) * 0.5][cut], close = r < 5
    const mid = close ? 0 : 0.7, rad = inside ? Math.min(r, 6) : r
    aim.set(p.x + Math.cos(yaw) * mid, p.y + look, p.z - Math.sin(yaw) * mid)
    want3.set(aim.x + Math.sin(ang) * rad, p.y + h, aim.z + Math.cos(ang) * rad)
    camera.position.lerp(want3, 1 - Math.exp(-2.5 * dt)); camera.lookAt(aim)
  }
  const director = createShow({ scene, camera, hero, love: love.root, me, mate: love, beat, stage: STAGE })
  let viralOn = false
  const viral = (v) => {
    if (v === viralOn) return
    viralOn = v
    if (!v) { director.stop(); action = null; return }
    if (inside) controls.enabled = true
    inside = riding = swinging = false; zones.swing.rotation.x = 0; vel.set(0, 0, 0)
    teleport(STAGE[0], 0.5, STAGE[1]); controls.target.set(STAGE[0], 2, STAGE[1]); camera.position.set(STAGE[0], 5, STAGE[1] + 12)
    hero.rotation.set(0, 0, 0); action = 'dance'; start = clock.elapsedTime
    if (beat.on) beat.stop()
    beat.start(); shot.copy(camera.position).sub(controls.target); glowWas = bloom.strength; lastBeat = -1
    director.start(); renderer.compile(scene, camera)
  }
  const kid = panda(false); kid.root.visible = false
  const film1 = createEpisode({ scene, camera, hero: me }), film2 = createEpisode2({ scene, camera, hero: me })
  let film = film1
  const sound = createCinema()
  const episode = (v, cb, part = 1, audio = true) => {
    if (!v) {
      if (!film.on) return
      film.stop(); sound.stop(); beat.stop(); love.root.visible = true; controls.enabled = true
      controls.target.set(hero.position.x, 1.5, hero.position.z); camera.position.set(hero.position.x, 7, hero.position.z + 13)
      return
    }
    viral(false)
    inside = riding = swinging = false; action = null; zones.swing.rotation.x = 0; vel.set(0, 0, 0)
    teleport(0, 0, -1); controls.enabled = false; love.root.visible = false; setNight(true)
    if (beat.on) beat.stop()
    window.speechSynthesis?.cancel(); window.speechSynthesis?.speak(new SpeechSynthesisUtterance(' '))
    if (film.on) film.stop()
    film = part === 2 ? film2 : film1
    renderer.compile(scene, camera); film.start(clock.getElapsedTime(), cb, audio); if (audio) sound.play(part); else sound.stop()
  }
  const act = (id) => {
    const p = hero.position
    if (id === 'use') return use()
    if (riding || swinging) action = 'sit'
    if (id === 'lantern') {
      const g = lantern(scene, p.y + 2.3); g.position.x = p.x; g.position.z = p.z
      fx.push({ m: g, life: 18, up: 1.1 })
    } else if (id === 'heart') {
      for (let i = 0; i < 14; i++) puff(p.x + rnd(-1, 1), p.y + rnd(1.5, 2.8), p.z + rnd(-1, 1), glow(0xff4d86), rnd(0.06, 0.16), 2.5, 1)
    } else if (!riding && !swinging) {
      action = id === 'dance' && action === 'dance' ? null : id; start = clock.elapsedTime
      if (action === 'dance' && !beat.on) {
        if (stageDist(hero.position.x, hero.position.z) < 8) hero.rotation.y = 0
        beat.start(); shot.copy(camera.position).sub(controls.target); glowWas = bloom.strength; lastBeat = -1
      }
    }
  }

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    renderer.setSize(w, h); composer.setSize(w, h)
    camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize); resize()

  const dustMat = std(0xffd0dc, { transparent: true, opacity: 0.7 })
  const vel = new V(), before = new V(), delta = new V(), up = new V(0, 1, 0)
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), t = (time.value = clock.elapsedTime)
    const p = hero.position, mag = Math.min(1, Math.hypot(input.x, input.y)), moving = mag > 0.1
    const speed = !moving ? 0 : riding ? 6 : mag > 0.75 ? 7.5 : 3.2
    before.copy(p)
    const want = new V(input.x, 0, input.y).normalize().applyAxisAngle(up, inside ? 0 : controls.getAzimuthalAngle()).multiplyScalar(speed)
    vel.lerp(want, 1 - Math.exp(-8 * dt))
    if (moving) {
      if (!riding) action = null
      const turn = Math.atan2(want.x, want.z) - hero.rotation.y
      hero.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12)
      if (speed > 4 && !riding && (dust -= dt) < 0) { dust = 0.12; puff(p.x, p.y + 0.15, p.z, dustMat, 0.07, 0.7, 0.5) }
    }
    let nx = p.x + vel.x * dt, nz = p.z + vel.z * dt
    const boat = zones.boat
    if (swinging) {
      const a = Math.sin(t * 2) * 0.7
      zones.swing.rotation.x = a; hero.rotation.set(a, 0, 0)
      p.set(SWING[0] - 0.85, zones.swing.position.y - 3.24 * Math.cos(a) - 0.05, SWING[1] - 3.3 * Math.sin(a))
    } else if (riding) {
      const r = Math.hypot(nx, nz), k = THREE.MathUtils.clamp(r, 135, 165) / r
      p.set(nx * k, -0.9 + Math.sin(t * 2) * 0.07, nz * k)
      boat.position.set(p.x - Math.sin(hero.rotation.y) * 0.8, p.y - 0.15, p.z - Math.cos(hero.rotation.y) * 0.8); boat.rotation.y = hero.rotation.y
    } else if (inside) {
      if (Math.hypot(nx, nz) < 1.2) { const k = 1.2 / Math.hypot(nx, nz); nx *= k; nz *= k }
      if (Math.hypot(nx + 4.4, nz + 2.8) < 1.9) { nx = p.x; nz = p.z }
      p.set(THREE.MathUtils.clamp(nx, -5.4, 5.4), HOME_Y, THREE.MathUtils.clamp(nz, -4.3, 4.6))
    } else {
      ;[nx, nz] = solid(nx, nz)
      const pier = (x, z) => Math.abs(x) < 1 && z > 123 && z < 136.3
      const ok = pier(nx, nz) || (Math.hypot(nx, nz) < 126 && (lakeDist(nx, nz) > LAKE.r || onBridge(nx, nz)))
      if (ok) { p.x = nx; p.z = nz }
      p.y = pier(p.x, p.z) ? 0.22 : onBridge(p.x, p.z) ? bridgeY(p.x) + 0.06 : ground(p.x, p.z)
    }
    delta.subVectors(p, before); camera.position.add(delta); controls.target.add(delta)
    if (!inside) controls.update(); else camera.lookAt(controls.target)
    show(t, dt, p)
    stage.update(t, dt, beat.beat(), action === 'dance' && stageDist(p.x, p.z) < 10, p)
    sun.position.set(p.x - 18, 20, p.z + 12); sun.target = hero
    zones.update(t, dt)
    npcs.update(t, p)
    if (!inside && (!grassAt || Math.hypot(p.x - grassAt.x, p.z - grassAt.z) > 7)) { grassAt = p.clone(); patches.forEach((f) => f(p.x, p.z)) }
    const now = find()
    if (now !== context) onContext((context = now))
    me.pose(speed > 4 ? t * 1.45 : t, moving && !riding, action, t - start, beat.beat())
    const q = love.root.position, side = new V(1.5, 0, -0.4).applyAxisAngle(up, hero.rotation.y).add(p)
    const far = !riding && !swinging && Math.hypot(side.x - q.x, side.z - q.z) > 0.15
    if (!swinging) hero.rotation.x = love.root.rotation.x = 0
    if (swinging) { q.set(p.x + 1.7, p.y, p.z); love.root.rotation.copy(hero.rotation) }
    else if (riding) { q.set(0, 0, -1.6).applyAxisAngle(up, hero.rotation.y).add(p); love.root.rotation.y = hero.rotation.y }
    else {
      if (far) {
        love.root.rotation.y = Math.atan2(side.x - q.x, side.z - q.z)
        q.x += (side.x - q.x) * Math.min(1, dt * 4); q.z += (side.z - q.z) * Math.min(1, dt * 4)
      } else love.root.rotation.y = hero.rotation.y
      if (!inside) [q.x, q.z] = solid(q.x, q.z)
      q.y = inside ? HOME_Y : onBridge(q.x, q.z) || Math.hypot(q.x, q.z) > 124 ? p.y : ground(q.x, q.z)
    }
    love.pose(t + 0.3, far, far ? null : action, t - start, beat.beat())
    birds.forEach((b) => {
      const a = t * 0.08 + b.o
      b.g.position.set(Math.cos(a) * b.r, b.y + Math.sin(t + b.o * 9), Math.sin(a) * b.r)
      b.g.rotation.y = -a
      b.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * Math.sin(t * 6 + b.o * 9) * 0.5))
    })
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
    director.update(t)
    film.update(t)
    if (film.on) bloom.strength = 0.26
    composer.render()
  })

  return {
    act, setNight, viral, episode, unlock: sound.unlock,
    music: (v) => (beat.music = v),
    onTalk: (f) => (onTalk = f),
    where: () => ({ x: hero.position.x, z: hero.position.z, a: hero.rotation.y, inside }),
    travel: (x, z) => {
      if (inside) controls.enabled = true
      inside = riding = swinging = false; action = null; zones.swing.rotation.x = 0; vel.set(0, 0, 0)
      teleport(x, ground(x, z), z); camera.position.set(x, ground(x, z) + 7, z + 13); controls.target.set(x, ground(x, z) + 1.5, z)
    },
    onContext: (f) => (onContext = f),
    move: (x, y) => { input.x = x; input.y = y },
    dispose: () => {
      renderer.setAnimationLoop(null); removeEventListener('resize', resize)
      beat.stop(); controls.dispose(); renderer.dispose(); renderer.domElement.remove()
    },
  }
}
