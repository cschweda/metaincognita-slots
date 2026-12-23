// app/utils/machineMusic.ts
// Every machine's own music, written for this app and played by the synth: a
// loop while the reels turn, a count-up when it pays, a call when it sits idle.
// The vintage Ballys have none, because the real ones had only bells and motors.
import type { MachineDef } from '~/engine'
import { bell, closeChannel, noiseBurst, openChannel, playInto, reducedMotion, startReelNoise, tone, type ReelNoise } from '~/utils/audio'

type Step = number | null
interface Tune {
  /** seconds per step; 16 steps make a bar */
  step: number
  /** MIDI note the numbers below count from */
  root: number
  lead: OscillatorType
  spin: Step[]
  bass: Step[]
  win: number[]
  drums: boolean
}
type Tier = 'none' | 'small' | 'medium' | 'big' | 'huge'

const _ = null
export const TUNES: Record<string, Tune> = {
  // a fairground organ
  'wonder-wheel': { step: 0.1, root: 72, lead: 'square', drums: true, win: [0, 4, 7, 12, 7, 12, 16, 19], spin: [0, 4, 7, 4, 0, 4, 7, 4, 2, 5, 9, 5, 2, 5, 9, 11], bass: [0, _, 7, _, 0, _, 7, _, 2, _, 9, _, 2, _, -5, _] },
  // jungle drums and a wooden flute
  'temple-of-gold': { step: 0.11, root: 69, lead: 'triangle', drums: true, win: [0, 3, 5, 7, 10, 12, 15, 17], spin: [0, _, 3, 5, _, 7, 5, 3, 0, _, 3, 5, 7, 10, 7, 5], bass: [0, 0, _, 0, _, 0, 0, _, 0, 0, _, 0, _, 7, 5, 3] },
  // five notes, gongs, and a hurry
  'dragons-hoard': { step: 0.095, root: 74, lead: 'square', drums: true, win: [0, 2, 4, 7, 9, 12, 14, 16], spin: [0, 2, 4, 7, 9, 7, 4, 2, 4, 7, 9, 12, 9, 7, 4, 7], bass: [0, _, 0, _, 7, _, 7, _, 0, _, 0, _, 9, _, 7, _] },
  // a creeping tiptoe that keeps bursting into a party
  'potion-party': { step: 0.1, root: 69, lead: 'square', drums: true, win: [0, 4, 7, 11, 12, 11, 12, 16], spin: [0, _, 3, _, 6, 7, _, 3, 0, _, 3, _, 8, 7, 6, 3], bass: [0, _, _, 0, _, _, 7, _, 0, _, _, 0, _, 6, 7, _] },
  // a tarantella
  'canal-royale': { step: 0.095, root: 71, lead: 'triangle', drums: true, win: [0, 3, 7, 12, 11, 12, 15, 19], spin: [0, 2, 3, 7, 3, 2, 0, -1, 0, 2, 3, 5, 7, 8, 7, 5], bass: [0, _, 7, _, 0, _, 7, _, -5, _, 2, _, -5, _, 2, _] },
  // a chase
  'thunder-vault': { step: 0.09, root: 67, lead: 'sawtooth', drums: true, win: [0, 5, 7, 12, 7, 12, 17, 19], spin: [0, 0, 12, 0, 10, 0, 7, 0, 0, 0, 12, 0, 14, 12, 10, 7], bass: [0, 0, 0, 0, 0, 0, 0, 0, -2, -2, -2, -2, 3, 3, 5, 5] },
  // a haunted organ
  'ruby-of-gargoyle': { step: 0.1, root: 67, lead: 'sawtooth', drums: true, win: [0, 3, 7, 12, 8, 12, 15, 20], spin: [12, 11, 12, 7, 8, 7, 3, 2, 0, 2, 3, 7, 8, 11, 12, 15], bass: [0, _, _, 0, -4, _, _, -4, 5, _, _, 5, 7, _, 7, _] },
  // the bright three-note ripple of a 1990s stepper bank
  'diamond-doubler': { step: 0.085, root: 72, lead: 'sine', drums: false, win: [0, 4, 7, 12, 16, 12, 16, 19], spin: [0, 4, 7, 12, 7, 4, 0, 4, 7, 12, 16, 12, 7, 4, 7, 4], bass: [0, _, _, _, 0, _, _, _, 5, _, _, _, 7, _, _, _] },
  // twelve-bar trouble
  'sevens-ablaze': { step: 0.095, root: 67, lead: 'sawtooth', drums: true, win: [0, 3, 5, 6, 7, 10, 12, 15], spin: [0, _, 0, 3, _, 0, 5, 6, 7, _, 7, 10, _, 7, 6, 3], bass: [0, 0, 4, 4, 7, 7, 9, 9, 10, 10, 9, 9, 7, 7, 4, 4] },
  // a parlor full of 8-bit
  'stock-rush': { step: 0.075, root: 76, lead: 'square', drums: true, win: [0, 4, 7, 12, 11, 12, 16, 19], spin: [0, 7, 4, 7, 0, 7, 4, 7, 5, 12, 9, 12, 7, 14, 11, 14], bass: [0, _, 0, _, 0, _, 0, _, 5, _, 5, _, 7, _, 7, _] }
}

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

function bar(t: Tune, at: number, lift = 0): void {
  for (let i = 0; i < 16; i++) {
    const when = at + i * t.step
    const n = t.spin[i]!
    const b = t.bass[i]!
    if (n !== null) tone(hz(t.root + lift + n), t.step * 1.5, 0.07, t.lead, when)
    if (b !== null) tone(hz(t.root + lift + b - 24), t.step * 1.7, 0.1, 'triangle', when)
    if (!t.drums) continue
    if (i % 4 === 0) tone(140, 0.12, 0.16, 'sine', when, 45)
    if (i % 8 === 4) noiseBurst(0.09, 0.09, 'bandpass', 1900, 0.8, when)
    if (i % 2 === 1) noiseBurst(0.03, 0.035, 'highpass', 7000, 1, when)
  }
}

// ── the reels themselves ──
// Every reel has its own noise, so the racket thins out as they stop one by one.
const REELS: Record<'vintage' | 'stepper' | 'video' | 'arcade', ReelNoise> = {
  // a big wooden ratchet and a tired motor
  vintage: { clicks: 21, pitch: 950, dry: 130, hum: 58, humVol: 0.16, vol: 0.04 },
  // stepper motors: a tight metallic purr
  stepper: { clicks: 36, pitch: 1700, dry: 260, hum: 120, humVol: 0.1, vol: 0.035 },
  // video reels: the flutter the real ones play through a speaker
  video: { clicks: 28, pitch: 2600, dry: 330, hum: 196, humVol: 0.05, vol: 0.03 },
  arcade: { clicks: 32, pitch: 2100, dry: 280, hum: 147, humVol: 0.09, vol: 0.04 }
}
const reelsFor = (family: MachineDef['family']): ReelNoise =>
  family === 'bally-em' ? REELS.vintage : family === 'stepper' ? REELS.stepper : family === 'pachislo' ? REELS.arcade : REELS.video
const turning = new Map<number, () => void>()

export function startReels(family: MachineDef['family'], count: number): void {
  stopReels()
  for (let r = 0; r < count; r++) {
    const stop = startReelNoise(reelsFor(family), r)
    if (stop !== null) turning.set(r, stop)
  }
}
export function stopReel(reel: number): void {
  turning.get(reel)?.()
  turning.delete(reel)
}
export function stopReels(): void {
  for (const reel of [...turning.keys()]) stopReel(reel)
}

let channel: GainNode | null = null
let next: ReturnType<typeof setTimeout> | undefined

/** Cuts whatever this machine is playing, reels included. */
export function stopTune(): void {
  stopReels()
  clearTimeout(next)
  if (channel !== null) closeChannel(channel)
  channel = null
}

/** Loops until stopTune(). Machines without a tune keep to bells and motors. */
export function startSpinTune(machineId: string | undefined): void {
  stopTune()
  const t = TUNES[machineId ?? '']
  if (t === undefined) return
  const mine = channel = openChannel()
  if (mine === null) return
  let n = 0
  const play = (): void => {
    // each bar climbs a little: the longer it turns, the more it promises
    playInto(mine, () => bar(t, n === 0 ? 0.02 : 0.1, Math.min(4, n)))
    next = setTimeout(play, 16 * t.step * 1000 - (n === 0 ? 80 : 0))
    n++
  }
  play()
}

const SECONDS: Record<Tier, number> = { none: 0, small: 0.9, medium: 2, big: 4.5, huge: 9 }

/** The count-up: coins pouring, the tune climbing, and a crash at the end. It
 *  runs for "wins" smaller than the bet as well, just as the real ones do. */
export function celebrate(machineId: string | undefined, tier: Tier): void {
  const len = SECONDS[tier] * (reducedMotion() ? 0.5 : 1)
  if (len === 0) return
  stopTune()
  const mine = channel = openChannel()
  if (mine === null) return
  const t = TUNES[machineId ?? '']
  playInto(mine, () => {
    for (let at = 0.1, i = 0; at < len; at += 0.075, i++) { // coins on metal
      tone(1900 + (i * 7 % 5) * 210, 0.06, 0.045, 'square', at)
      if (i % 2 === 0) noiseBurst(0.045, 0.1, 'bandpass', 4200 + (i % 3) * 700, 6, at)
    }
    if (t === undefined) {
      for (let at = 0; at < len; at += 0.13) bell(1318, 0.35, 0.13, at) // the bell on top of the cabinet
      return
    }
    const steps = Math.floor(len / t.step)
    for (let i = 0; i < steps; i++) {
      const lift = Math.min(12, Math.floor(i / t.win.length) * 2)
      const f = hz(t.root + lift + t.win[i % t.win.length]!)
      tone(f, t.step * 1.6, 0.085, t.lead, i * t.step)
      if (i % 2 === 0) tone(f / 4, t.step * 2, 0.11, 'triangle', i * t.step)
      if (t.drums && i % 4 === 0) tone(150, 0.12, 0.17, 'sine', i * t.step, 45)
    }
    if (tier === 'huge') {
      for (let at = 0; at < len - 0.6; at += 0.62) tone(620, 0.6, 0.055, 'sawtooth', at, at % 1.24 < 0.6 ? 1240 : 400)
      noiseBurst(Math.min(5, len), 0.16, 'bandpass', 1100, 0.6, 0.3) // the crowd turns round
    }
    for (const n of [0, 4, 7, 12]) bell(hz(t.root + n), 1.1, 0.08, len)
    noiseBurst(0.7, 0.13, 'highpass', 5000, 0.8, len)
  })
}

/** An idle machine calling across the room: one bar and a flourish. */
export function callOut(machineId: string | undefined): void {
  const t = TUNES[machineId ?? '']
  if (t === undefined || channel !== null) return
  const mine = openChannel(0.8)
  if (mine === null) return
  playInto(mine, () => {
    bar(t, 0.02)
    t.win.forEach((n, i) => bell(hz(t.root + n), 0.35, 0.05, 16 * t.step + i * 0.07))
  })
  next = setTimeout(stopTune, 16 * t.step * 1000 + 1400)
  channel = mine
}
