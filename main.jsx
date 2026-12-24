import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createWorld } from './scene.js'
import './style.css'

const ACTIONS = [
  ['jump', '🤸', 'Sakrash'], ['bow', '🙇', 'Ta’zim'], ['meditate', '🧘', 'Meditatsiya'],
  ['dance', '💃', 'Raqs'], ['heart', '💗', 'Yurak'], ['lantern', '🏮', 'Fonus'],
]

function App() {
  const host = useRef(), world = useRef()
  const [night, setNight] = useState(false)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const tg = window.Telegram?.WebApp
    tg?.ready(); tg?.expand(); tg?.disableVerticalSwipes?.()
    world.current = createWorld(host.current)
    return () => world.current.dispose()
  }, [])

  const move = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    let x = (e.clientX - r.left - r.width / 2) / 45
    let y = (e.clientY - r.top - r.height / 2) / 45
    const len = Math.max(1, Math.hypot(x, y))
    x /= len; y /= len
    setKnob({ x, y }); world.current.move(x, y)
  }
  const stop = () => { setKnob({ x: 0, y: 0 }); world.current.move(0, 0) }

  return (
    <div className="relative h-full w-full">
      <div ref={host} className="absolute inset-0" />
      <header className="absolute inset-x-3 top-3 flex items-center justify-between">
        <h1 className="rounded-full border-2 border-amber-300 bg-red-800/90 px-4 py-2 text-base text-amber-100">Sevishganlar oroli</h1>
        <button className="h-11 w-11 rounded-full bg-white/80 text-xl" aria-label="Kun yoki tun"
          onClick={() => { world.current.setNight(!night); setNight(!night) }}>{night ? '☀️' : '🌙'}</button>
      </header>
      <div className="absolute bottom-8 left-5 h-32 w-32 touch-none rounded-full border-2 border-white/70 bg-white/25"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
        onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
        <div className="pointer-events-none absolute left-10 top-10 h-12 w-12 rounded-full bg-red-700 shadow-lg"
          style={{ transform: `translate(${knob.x * 40}px, ${knob.y * 40}px)` }} />
      </div>
      <div className="absolute bottom-6 right-3 grid grid-cols-2 gap-2">
        {ACTIONS.map(([id, icon, label]) => (
          <button key={id} aria-label={label} onClick={() => world.current.act(id)}
            className="h-14 w-14 rounded-full border-2 border-amber-300 bg-red-800/85 text-2xl active:scale-90">{icon}</button>
        ))}
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
