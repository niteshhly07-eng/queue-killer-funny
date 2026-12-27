// Zero-asset Web Audio API comedy SFX engine (optional mute toggle!)

import { setVoiceMuted } from './voice'

let ctx = null
let muted = false

function getCtx() {
  if (muted) return null
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

export function setMuted(val) {
  muted = val
  setVoiceMuted(val)
}

export function isMuted() {
  return muted
}

// Cute bouncy pop for stickers & buttons
export function playPop(pitch = 420) {
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(pitch, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(pitch * 1.9, c.currentTime + 0.08)
  g.gain.setValueAtTime(0.14, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.11)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.12)
}

// Canteen steel bell / counter ding
export function playBell() {
  const c = getCtx()
  if (!c) return
  ;[880, 1320].forEach((freq, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(freq, c.currentTime + i * 0.02)
    g.gain.setValueAtTime(0.16, c.currentTime + i * 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.55)
    o.connect(g).connect(c.destination)
    o.start(c.currentTime + i * 0.02)
    o.stop(c.currentTime + 0.58)
  })
}

// Dramatic vine-boom-style low thud for stamp slams / Extra Spicy roasts / Chappal alert
export function playBoom() {
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(145, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(38, c.currentTime + 0.35)
  g.gain.setValueAtTime(0.32, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.42)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.44)
}

// Biscuit crunch noise burst
export function playCrunch() {
  const c = getCtx()
  if (!c) return
  const bufferSize = c.sampleRate * 0.16
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 1.8)
    data[i] = (Math.random() * 2 - 1) * env * (Math.random() > 0.4 ? 1 : 0.2)
  }
  const src = c.createBufferSource()
  src.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1800
  filter.Q.value = 1.2
  const g = c.createGain()
  g.gain.value = 0.25
  src.connect(filter).connect(g).connect(c.destination)
  src.start()
}

// Funny buzzer for sold out items / denied action
export function playBuzzer() {
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sawtooth'
  o.frequency.setValueAtTime(175, c.currentTime)
  o.frequency.linearRampToValueAtTime(135, c.currentTime + 0.22)
  g.gain.setValueAtTime(0.11, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.24)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.25)
}

// Coin chime for stock exchange trades
export function playCoin(up = true) {
  const c = getCtx()
  if (!c) return
  const notes = up ? [587, 880] : [440, 293]
  notes.forEach((f, idx) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'square'
    o.frequency.setValueAtTime(f, c.currentTime + idx * 0.06)
    g.gain.setValueAtTime(0.07, c.currentTime + idx * 0.06)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + idx * 0.06 + 0.16)
    o.connect(g).connect(c.destination)
    o.start(c.currentTime + idx * 0.06)
    o.stop(c.currentTime + idx * 0.06 + 0.17)
  })
}

// Boing for runaway VIP button!
export function playBoing() {
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(220, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.08)
  o.frequency.exponentialRampToValueAtTime(280, c.currentTime + 0.19)
  g.gain.setValueAtTime(0.18, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.24)
}

// Party fanfare for Judges button / ticket issued
export function playFanfare() {
  const c = getCtx()
  if (!c) return
  ;[523, 659, 784, 1046].forEach((freq, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    const t = c.currentTime + i * 0.075
    o.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(0.14, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + 0.27)
  })
}
