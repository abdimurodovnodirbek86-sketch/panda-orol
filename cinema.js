// "Soya Ajdarhosi" 1-qism ovozlari (tashqi faylsiz)
export function createCinema() {
  let ctx, out, bus
  const unlock = () => {
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch {}
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      out = ctx.createDynamicsCompressor(); const up = ctx.createGain(); up.gain.value = 1.6
      out.connect(up).connect(ctx.destination)
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  const env = (g, at, len, vol, attack) => {
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  }
  const tone = (at, f, to, len, vol, type = 'sine', attack = 0.02) => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + len)
    env(g, at, len, vol, attack); o.connect(g).connect(bus); o.start(at); o.stop(at + len + 0.05)
  }
  const noise = (at, len, vol, freq, type = 'lowpass', attack = 0.05) => {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = b; f.type = type; f.frequency.value = freq; env(g, at, len, vol, attack)
    s.connect(f).connect(g).connect(bus); s.start(at)
  }
  const stop = () => { if (bus) bus.disconnect(); bus = null }
  const play = (part = 1) => {
    unlock(); stop()
    bus = ctx.createGain(); bus.gain.value = 0.35; bus.connect(out)
    const t = ctx.currentTime + 0.05
    if (part === 2) {
      for (let s = 0; s < 33; s += 0.5) { const v = 0.25 + (s / 33) * 0.3; tone(t + s, 130, 42, 0.24, v); if (s % 2 === 1.5) tone(t + s + 0.25, 120, 45, 0.2, v) }
      for (let s = 0; s < 36; s += 4) tone(t + s, 55, 55, 4, 0.18, 'sawtooth', 1)
      noise(t, 1, 0.7, 1200, 'lowpass', 0.01)
      noise(t + 1, 1.3, 0.9, 1500, 'bandpass', 0.9); tone(t + 1.9, 220, 28, 1.6, 1)
      for (const s of [7, 9, 11]) { noise(t + s, 0.2, 0.9, 2000, 'highpass', 0.005); noise(t + s, 1.5, 0.9, 250); tone(t + s, 90, 30, 1.2, 0.8) }
      noise(t + 16, 2.5, 0.5, 900, 'lowpass', 0.4)
      tone(t + 18.5, 190, 55, 2, 0.6, 'sawtooth', 0.15); noise(t + 18.5, 2, 0.8, 500)
      tone(t + 23, 200, 1200, 2, 0.4, 'sawtooth', 0.4); noise(t + 23.3, 2.2, 0.7, 2500, 'bandpass', 0.1); tone(t + 25.2, 160, 28, 1.3, 1)
      noise(t + 28.5, 4.5, 0.35, 1400, 'bandpass', 0.5)
      ;[523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(t + 29 + i * 0.6, f, f, 1.2, 0.2, 'triangle'))
      ;[880, 1108, 1318, 1760].forEach((f, i) => tone(t + 34 + i * 0.15, f, f, 1.2, 0.2, 'triangle'))
      return
    }
    noise(t, 26.5, 0.12, 500, 'lowpass', 2) // shamol
    for (let s = 0; s < 26; s += 3.5) { tone(t + s, 110, 108, 3.6, 0.16, 'sawtooth', 1); tone(t + s, 164.8, 164, 3.6, 0.1, 'sawtooth', 1) }
    for (let s = 0; s < 23; s += 0.75) tone(t + s, 130, 45, 0.3, s < 13 ? 0.35 : 0.55)
    noise(t + 6, 1.5, 0.5, 900, 'bandpass', 0.8)
    tone(t + 9, 180, 60, 1.1, 0.5, 'sawtooth', 0.15); noise(t + 9, 1.1, 0.5, 600)
    noise(t + 16, 0.25, 1, 2000, 'highpass', 0.005); noise(t + 16.05, 2, 1, 250, 'lowpass', 0.02); tone(t + 16.05, 90, 30, 1.6, 0.9)
    tone(t + 17.2, 700, 950, 0.3, 0.2, 'triangle'); tone(t + 17.9, 850, 600, 0.35, 0.18, 'triangle')
    noise(t + 23, 2, 0.9, 1100, 'lowpass', 0.3); tone(t + 23, 140, 55, 2, 0.4, 'sawtooth', 0.2)
    tone(t + 26.5, 200, 35, 0.9, 1)
    ;[880, 1108, 1318, 1760].forEach((f, i) => tone(t + 27 + i * 0.14, f, f, 1, 0.22, 'triangle'))
  }
  return { unlock, play, stop }
}
