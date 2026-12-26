// 1-qism ovozi: hammasi oldindan audio soatiga yoziladi, shuning uchun aniq chalinadi
export function createCinema() {
  let ctx, out, bus
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12)

  const unlock = () => {
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch {}
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      const comp = ctx.createDynamicsCompressor(), makeup = ctx.createGain()
      comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 8; comp.attack.value = 0.005; comp.release.value = 0.2
      makeup.gain.value = 1.8
      comp.connect(makeup).connect(ctx.destination); out = comp
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  // bitta nota: ohang, boshlanishi, uzunligi, balandligi
  const tone = (at, f, len, vol, type = 'triangle', to = f, attack = 0.01) => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + len)
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    o.connect(g).connect(bus); o.start(at); o.stop(at + len + 0.05)
  }
  const piano = (at, midi, len, vol) => {
    tone(at, hz(midi), len, vol)
    tone(at, hz(midi) * 2, len * 0.6, vol * 0.35, 'sine')
    tone(at, hz(midi) * 3, len * 0.3, vol * 0.15, 'sine')
  }
  const bell = (at, midi, vol = 0.25) => { tone(at, hz(midi), 1.4, vol, 'sine'); tone(at, hz(midi) * 2.76, 0.6, vol * 0.35, 'sine') }

  const rain = (at) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12
    }
    const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = b; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 400; lp.type = 'lowpass'; lp.frequency.value = 6000
    g.gain.setValueAtTime(0.0001, at); g.gain.setValueAtTime(0.0001, at + 2.1); g.gain.linearRampToValueAtTime(0.45, at + 2.5); g.gain.setValueAtTime(0.45, at + 6)
    g.gain.linearRampToValueAtTime(0.3, at + 8.2); g.gain.linearRampToValueAtTime(0.08, at + 9); g.gain.linearRampToValueAtTime(0.0001, at + 12)
    s.connect(hp).connect(lp).connect(g).connect(bus); s.start(at); s.stop(at + 12.1)
  }

  const stop = () => { if (bus) bus.disconnect(); bus = null }

  const play = () => {
    unlock(); stop()
    bus = ctx.createGain(); bus.gain.value = 0.55; bus.connect(out)
    const t = ctx.currentTime + 0.05
    rain(t)
    tone(t + 1, 160, 0.45, 0.9, 'sine', 45)
    // 0-6 s: g'amgin Am F C G
    ;[[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]].forEach((chord, i) =>
      chord.forEach((n, j) => piano(t + i * 1.5 + j * 0.12, n + 12, 1.8, 0.22)))
    // xo'rsinish va yig'i
    tone(t + 1.3, 620, 0.7, 0.14, 'sine', 380, 0.15)
    ;[4.45, 4.8, 5.15].forEach((s) => tone(t + s, 700, 0.25, 0.18, 'sine', 470, 0.04))
    // 6 s: sehrli qo'ng'iroqcha, keyin iliq musiqa C G Am F
    ;[84, 88, 91, 96].forEach((n, i) => bell(t + 6 + i * 0.11, n))
    ;[[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]].forEach((chord, i) => {
      const at = t + 6 + i * 1.5, vol = 0.07 + i * 0.015
      chord.forEach((n) => tone(at, hz(n), 1.7, vol, 'sawtooth', hz(n), 0.5))
      ;[0, 1, 2, 1].forEach((k, j) => piano(at + j * 0.375, chord[k] + 12, 0.9, 0.2))
      bell(at + 0.75, chord[2] + 24, 0.1)
    })
    // 12-15 s: ding-dong, yurak urishi, quvnoq ovozlar
    bell(t + 12, 76, 0.4); bell(t + 12.45, 72, 0.4)
    for (let s = 12.2; s < 14.8; s += 0.8) { tone(t + s, 180, 0.18, 0.5, 'sine', 90); tone(t + s + 0.2, 160, 0.16, 0.35, 'sine', 85) }
    ;[13.1, 13.3].forEach((s, i) => tone(t + s, 500 + i * 150, 0.18, 0.2, 'square', 1000 + i * 250))
    ;[60, 64, 67, 72].forEach((n, i) => piano(t + 13.8 + i * 0.12, n + 12, 1.2, 0.22))
  }
  return { unlock, play, stop }
}
