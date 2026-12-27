import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUp, HandHeart, Flower2, Music, Heart, Flame, Sun, Moon, Swords, Eye, Maximize, Play, Volume2, VolumeX } from 'lucide-react'
import { createWorld } from './scene.js'
import { ZONES, HOUSES } from './world.js'
import './style.css'

const ACTIONS = [
  ['jump', ArrowUp, 'Tepki'], ['stance', Swords, 'Jang'], ['bow', HandHeart, 'Ta’zim'], ['meditate', Flower2, 'Meditatsiya'],
  ['dance', Music, 'Raqs'], ['heart', Heart, 'Yurak'], ['lantern', Flame, 'Fonus'],
]
const ROUND = 'glass grid h-[42px] w-[42px] place-items-center rounded-full active:scale-90'

function IslandMap({ me, onPick }) {
  return (
    <svg viewBox="-145 -145 290 290" className="h-full w-full">
      <circle r="138" fill="#1c8f96" /><circle r="126" fill="#e8cf98" /><circle r="119" fill="#5f8f3a" />
      {ZONES.map(([n, x, z]) => <line key={n} x2={x} y2={z} stroke="#d8cfc4" strokeWidth="3" strokeDasharray="5 3" />)}
      <rect x="-7" y="-16" width="14" height="14" fill="#a8231c" />
      {HOUSES.map(([k, x, z]) => <rect key={k} x={x - 4} y={z - 4} width="8" height="8" fill="#fff3d6" />)}
      {onPick && ZONES.map(([n, x, z], i) => (
        <g key={n} onClick={() => onPick(x, z)}>
          <circle cx={x} cy={z} r="11" fill="#a8231c" stroke="#ffd682" strokeWidth="2" />
          <text x={x} y={z + 4} textAnchor="middle" fontSize="12" fill="#fff">{i + 1}</text>
        </g>
      ))}
      <path d="M0 11 L-7 -7 L0 -3 L7 -7 Z" fill="#fff" stroke="#000" transform={`translate(${me.x} ${me.z}) rotate(${(-me.a * 180) / Math.PI})`} />
    </svg>
  )
}

function App() {
  const host = useRef(), world = useRef()
  const tap = useRef(0), timer = useRef(), dancing = useRef(false)
  const [night, setNight] = useState(false)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const [context, setContext] = useState('')
  const [me, setMe] = useState({ x: 0, z: 4, a: 0 })
  const [full, setFull] = useState(false)
  const [fade, setFade] = useState(false)
  const [talk, setTalk] = useState(null)
  const [clean, setClean] = useState(false)
  const [music, setMusic] = useState(false)
  const [sub, setSub] = useState(null)
  const [filmSound, setFilmSound] = useState(true)

  useEffect(() => {
    const tg = window.Telegram?.WebApp
    tg?.ready(); tg?.expand(); tg?.disableVerticalSwipes?.()
    world.current = createWorld(host.current)
    world.current.onContext(setContext)
    world.current.onTalk((n) => setTalk({ ...n, i: 0 }))
    return () => { clearTimeout(timer.current); world.current.dispose() }
  }, [])

  // toza ekranda interfeys yangilanmaydi: video qotmaydi
  useEffect(() => {
    if (clean) return
    const id = setInterval(() => world.current && setMe(world.current.where()), 150)
    return () => clearInterval(id)
  }, [clean])

  const stopDance = () => { dancing.current = false; clearTimeout(timer.current) }

  const fullscreen = () => {
    const tg = window.Telegram?.WebApp
    const el = document.documentElement
    try {
      if (tg?.initData && tg.requestFullscreen) tg.requestFullscreen()
      else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {})
    } catch {}
  }

  const act = (id) => {
    world.current.act(id)
    const start = id === 'dance' && !dancing.current
    stopDance()
    if (start) { dancing.current = true; timer.current = setTimeout(() => setClean(true), 2000) }
  }

  // toza ekranda 2 marta tez bosilsa tugmalar qaytadi
  const doubleTap = () => {
    if (!clean) return
    const now = Date.now()
    if (now - tap.current < 350) { world.current.viral(false); world.current.episode(false); world.current.setNight(night); setSub(null); stopDance(); setClean(false); tap.current = 0 } else tap.current = now
  }

  const move = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / 36
    let y = (e.clientY - r.top - r.height / 2) / 36
    const len = Math.max(1, Math.hypot(x, y))
    x /= len; y /= len
    setKnob({ x, y }); world.current.move(x, y)
    if (Math.hypot(x, y) > 0.1) stopDance()
  }
  const stop = () => { setKnob({ x: 0, y: 0 }); world.current.move(0, 0) }

  const use = () => {
    stopDance()
    if (context !== 'Uyga kirish' && context !== 'Uydan chiqish') return world.current.act('use')
    setFade(true)
    setTimeout(() => { world.current.act('use'); setFade(false) }, 350)
  }
  const travel = (x, z) => { stopDance(); world.current.travel(x, z); setFull(false) }

  return (
    <div className="relative h-full w-full" onPointerUp={doubleTap} onPointerDown={() => world.current?.unlock()}>
      <div ref={host} className="absolute inset-0" />

      {!clean && (
        <div style={{ opacity: 0.75 }}>
          <button onClick={fullscreen} className="glass absolute left-2 top-2 flex h-[42px] items-center gap-2 rounded-full px-3 text-xs">
            <Maximize size={14} />Sevishganlar oroli
          </button>
          <button aria-label="Kun yoki tun" className={`${ROUND} absolute right-14 top-2`}
            onClick={() => { world.current.setNight(!night); setNight(!night) }}>
            {night ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button aria-label="Toza ekran" className={`${ROUND} absolute right-2 top-2`}
            onClick={() => { tap.current = 0; setClean(true) }}><Eye size={18} /></button>

          <button aria-label="Xarita" onClick={() => setFull(true)} className="glass absolute right-2 top-14 h-20 w-20 overflow-hidden rounded-full p-0"><IslandMap me={me} /></button>

          <button className="glass absolute left-2 top-14 flex h-[42px] items-center gap-2 rounded-full px-4 text-sm font-bold"
            onClick={() => { stopDance(); setFull(false); setTalk(null); tap.current = 0; setClean(true); fullscreen(); world.current.viral(true) }}>
            <Play size={16} />Viral Shorts
          </button>
          <button aria-label="Musiqa" className={`${ROUND} absolute left-2 top-28`}
            onClick={() => { world.current.music(!music); setMusic(!music) }}>
            {music ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button className="glass absolute left-2 top-40 flex h-[42px] items-center gap-2 rounded-full px-4 text-sm font-bold"
            onClick={() => { stopDance(); setFull(false); setTalk(null); tap.current = 0; setClean(true); fullscreen(); world.current.episode(true, setSub) }}>
            <Play size={16} />1-qismni boshlash
          </button>
          <button className="glass absolute left-2 top-52 flex h-[42px] items-center gap-2 rounded-full px-4 text-sm font-bold"
            onClick={() => { stopDance(); setFull(false); setTalk(null); tap.current = 0; setClean(true); fullscreen(); world.current.episode(true, setSub, 2, filmSound) }}>
            <Play size={16} />2-qismni boshlash
          </button>

          <button onClick={() => setFilmSound(!filmSound)} className="glass absolute left-2 top-64 flex h-[42px] items-center gap-2 rounded-full px-4 text-sm">
            {filmSound ? <Volume2 size={16} /> : <VolumeX size={16} />}2-qism ovozi
          </button>

          {context && (
            <button onClick={use} className="glass absolute bottom-52 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-5 py-2 text-sm">{context}</button>
          )}

          <div className="glass absolute bottom-6 left-3 h-24 w-24 touch-none rounded-full"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
            onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
            <div className="pointer-events-none absolute left-7 top-7 h-10 w-10 rounded-full bg-amber-200/80"
              style={{ transform: `translate(${knob.x * 28}px, ${knob.y * 28}px)` }} />
          </div>

          <div className="absolute bottom-4 right-2 grid grid-cols-2 gap-1.5">
            {ACTIONS.map(([id, Icon, label]) => (
              <button key={id} aria-label={label} onClick={() => act(id)} className={ROUND}><Icon size={18} /></button>
            ))}
          </div>
        </div>
      )}

      {clean && sub && (
        <div key={sub.a} className="film pointer-events-none absolute inset-x-6 bottom-[30%] text-center text-white">
          <p className="text-2xl font-extrabold leading-tight">{sub.a}</p>
          {sub.b && <p className="mt-3 text-lg font-bold text-amber-200">{sub.b}</p>}
        </div>
      )}
      <style>{'.film{animation:in .5s ease both;text-shadow:0 2px 8px #000,0 0 3px #000}@keyframes in{from{opacity:0;transform:translateY(8px)}}'}</style>

      {full && !clean && (
        <div className="glass absolute inset-3 z-10 flex flex-col items-center justify-center gap-2 rounded-3xl p-3">
          <div className="aspect-square w-full max-w-md"><IslandMap me={me} onPick={travel} /></div>
          <div className="grid w-full max-w-md grid-cols-2 gap-2">
            {ZONES.map(([n, x, z], i) => <button key={n} className="glass rounded-xl px-2 py-2 text-xs" onClick={() => travel(x, z)}>{i + 1}. {n}</button>)}
          </div>
          <button className="glass rounded-full px-6 py-2" onClick={() => setFull(false)}>Yopish</button>
        </div>
      )}

      {talk && !clean && (
        <div className="absolute inset-x-3 bottom-4 z-10 rounded-2xl bg-amber-50 p-4 text-stone-800 shadow-2xl">
          <b className="text-red-900">{talk.face} {talk.name}</b>
          <p className="my-2">{talk.lines[talk.i]}</p>
          <div className="flex justify-end gap-2">
            <button className="px-4 py-2" onClick={() => setTalk(null)}>Yopish</button>
            <button className="rounded-full bg-red-800 px-5 py-2 text-amber-50" onClick={() => setTalk({ ...talk, i: (talk.i + 1) % talk.lines.length })}>Keyingi</button>
          </div>
        </div>
      )}

      <div className={`pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-300 ${fade ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
