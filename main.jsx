import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUp, HandHeart, Flower2, Music, Heart, Flame, Sun, Moon } from 'lucide-react'
import { createWorld } from './scene.js'
import './style.css'

const ACTIONS = [
  ['jump', ArrowUp, 'Sakrash'], ['bow', HandHeart, 'Ta’zim'], ['meditate', Flower2, 'Meditatsiya'],
  ['dance', Music, 'Raqs'], ['heart', Heart, 'Yurak'], ['lantern', Flame, 'Fonus'],
]

function App() {
  const host = useRef(), world = useRef()
  const [night, setNight] = useState(false)
  const [context, setContext] = useState('')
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
        <button onClick={() => world.current.act('use')} className="glass absolute bottom-60 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-6 py-3 text-base font-semibold">{context}</button>
      )}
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
