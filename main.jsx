import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUp, HandHeart, Flower2, Music, Heart, Flame, Sun, Moon } from 'lucide-react'
import { createWorld } from './scene.js'
import { ZONES, HOUSES } from './world.js'
import './style.css'

const ACTIONS = [
  ['jump', ArrowUp, 'Sakrash'], ['bow', HandHeart, 'Ta’zim'], ['meditate', Flower2, 'Meditatsiya'],
  ['dance', Music, 'Raqs'], ['heart', Heart, 'Yurak'], ['lantern', Flame, 'Fonus'],
]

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
  const [night, setNight] = useState(false)
  const [context, setContext] = useState('')
  const [me, setMe] = useState({ x: 0, z: 4, a: 0 })
  const [full, setFull] = useState(false)
  const [fade, setFade] = useState(false)
  useEffect(() => {
    const id = setInterval(() => world.current && setMe(world.current.where()), 150)
    return () => clearInterval(id)
  }, [])
  const use = () => {
    if (context !== 'Uyga kirish' && context !== 'Uydan chiqish') return world.current.act('use')
    setFade(true)
    setTimeout(() => { world.current.act('use'); setFade(false) }, 350)
  }
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const tg = window.Telegram?.WebApp
    tg?.ready(); tg?.expand(); tg?.disableVerticalSwipes?.()
    world.current = createWorld(host.current)
    world.current.onContext(setContext)
    return () => world.current.dispose()
  }, [])

  const move = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / 40
    let y = (e.clientY - r.top - r.height / 2) / 40
    const len = Math.max(1, Math.hypot(x, y))
    x /= len; y /= len
    setKnob({ x, y }); world.current.move(x, y)
  }
  const stop = () => { setKnob({ x: 0, y: 0 }); world.current.move(0, 0) }

  return (
    <div className="relative h-full w-full">
      <div ref={host} className="absolute inset-0" />
      <header className="absolute inset-x-3 top-3 flex items-center justify-between">
        <h1 className="glass rounded-2xl px-4 py-2 text-sm font-semibold">Sevishganlar oroli</h1>
        <button className="glass grid h-11 w-11 place-items-center rounded-full" aria-label="Kun yoki tun"
          onClick={() => { world.current.setNight(!night); setNight(!night) }}>
          {night ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>
      {context && (
        <button onClick={use} className="glass absolute bottom-60 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-6 py-3 text-base font-semibold">{context}</button>
      )}
      <button aria-label="Xarita" onClick={() => setFull(true)} className="glass absolute right-3 top-16 h-28 w-28 overflow-hidden rounded-full p-0"><IslandMap me={me} /></button>
      {full && (
        <div className="glass absolute inset-3 z-10 flex flex-col items-center justify-center gap-2 rounded-3xl p-3">
          <div className="aspect-square w-full max-w-md"><IslandMap me={me} onPick={(x, z) => { world.current.travel(x, z); setFull(false) }} /></div>
          <div className="grid w-full max-w-md grid-cols-2 gap-2">
            {ZONES.map(([n, x, z], i) => <button key={n} className="glass rounded-xl px-2 py-2 text-xs" onClick={() => { world.current.travel(x, z); setFull(false) }}>{i + 1}. {n}</button>)}
          </div>
          <button className="glass rounded-full px-6 py-2" onClick={() => setFull(false)}>Yopish</button>
        </div>
      )}
      <div className={`pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-300 ${fade ? 'opacity-100' : 'opacity-0'}`} />
      <div className="glass absolute bottom-8 left-5 h-28 w-28 touch-none rounded-full"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
        onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
        <div className="pointer-events-none absolute left-8 top-8 h-12 w-12 rounded-full bg-amber-200/80 shadow-lg"
          style={{ transform: `translate(${knob.x * 32}px, ${knob.y * 32}px)` }} />
      </div>
      <div className="absolute bottom-6 right-3 grid grid-cols-2 gap-2">
        {ACTIONS.map(([id, Icon, label]) => (
          <button key={id} aria-label={label} onClick={() => world.current.act(id)}
            className="glass flex h-16 w-16 flex-col items-center justify-center rounded-2xl active:scale-90"><Icon size={22} /><span className="text-[9px]">{label}</span></button>
        ))}
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
