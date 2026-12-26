// 132 BPM, o'zimiz yozgan ritm (tashqi faylsiz)
export function createBeat() {
  let ctx, out, timer, t0 = 0, step = 0
  const SPB = 60 / 132
  const tone = (at, freq, end, len, vol, type = 'sine') => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(end, at + len)
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + len)
    o.connect(g).connect(out); o.start(at); o.stop(at + len)
  }
  const noise = (at, len, vol, freq) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = b; f.type = 'highpass'; f.frequency.value = freq; g.gain.value = vol
    s.connect(f).connect(g).connect(out); s.start(at)
  }
  const BASS = [55, 55, 65.4, 73.4], LEAD = [440, 0, 523, 587, 0, 659, 587, 0, 392, 0, 440, 523, 0, 440, 330, 0]
  const tick = () => {
    while (t0 + step * SPB / 2 < ctx.currentTime + 0.15) {
      const at = t0 + step * SPB / 2
      if (api.music) {
      if (step % 2 === 0) { tone(at, 150, 40, 0.3, 0.9); if (step % 4 === 2) noise(at, 0.15, 0.35, 1500) }
      else { noise(at, 0.05, 0.25, 7000); const f = BASS[Math.floor(step / 8) % 4]; tone(at, f, f, 0.18, 0.25, 'sawtooth') }
      const n = LEAD[step % 16]
      if (n) tone(at, n, n, 0.16, 0.09, 'square')
      }
      step++
    }
  }
  const api = {
    on: false,
    music: false,
    sfx(kind, f) {
      if (!api.on) return
      const at = ctx.currentTime
      if (kind === 'chime') [784, 988, 1175, 1568].forEach((f, i) => tone(at + i * 0.14, f, f, 0.6, 0.18, 'triangle'))
      if (kind === 'note') tone(at, f, f * 0.995, 1.3, 0.14, 'triangle')
      if (kind === 'rain') noise(at, 1, 0.05, 3000)
      if (kind === 'boom') { tone(at, 120, 28, 0.9, 1); noise(at, 0.3, 0.3, 200) }
      if (kind === 'cheer') { noise(at, 1.6, 0.18, 900); noise(at + 0.2, 1.3, 0.12, 1800) }
      if (kind === 'firework') { tone(at, 300, 1500, 0.35, 0.15, 'triangle'); noise(at + 0.35, 0.8, 0.4, 2500) }
    },
    start() {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)()
      ctx.resume(); out = ctx.createGain(); out.gain.value = 0.6; out.connect(ctx.destination)
      t0 = ctx.currentTime + 0.1; step = 0; api.on = true; timer = setInterval(tick, 40)
    },
    stop() { if (!api.on) return; api.on = false; clearInterval(timer); out.disconnect() },
    beat: () => (api.on ? Math.max(0, ctx.currentTime - t0) / SPB : 0),
  }
  return api
}
