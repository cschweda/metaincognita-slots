/**
 * The sound engine: pure Web Audio, CSP-clean (no inline scripts, no external
 * media). Almost everything is synthesized; the few files are listed in
 * public/audio/CREDITS.md. Self-contained and SSR-safe.
 *
 * Browser autoplay policy: an AudioContext starts suspended until a user
 * gesture, so unlock() must be called from a click/keydown. Every play fn is a
 * no-op when muted, on the server, or before unlock — they never throw.
 *
 * Sound defaults ON (the racket is the point) with a visible toggle; reduced-
 * motion shortens the longest fanfares.
 */

import { ref } from 'vue'
import { nextBackRoomSound, nextLobbySound } from '~/utils/lobbyMachines'

const MUTE_KEY = 'slots-sound-muted'
const FLOOR_MUTE_KEY = 'slots-floor-muted'

// ── The mix ─────────────────────────────────────────────────────────────────
// Machine sounds and the casino floor each have their own volume, and share one
// limiter: loud, like standing in front of the real thing, without distorting.
const MACHINE_GAIN = 4.6
// The machine in front of you sits a little above the crowd. Every sound was
// measured against the recording at these two levels.
const FLOOR_GAIN = 0.55
// The lobby has no game to sit under, so the room itself is louder there: the crowd,
// a second deeper crowd behind it, and the machines across the floor.
const LOBBY_CROWD_GAIN = 0.95
const LOBBY_GAIN = 1
const LOBBY_MACHINE_GAIN = 2.4
/** the casino's crowd, heard through the back room's wall */
const BACK_ROOM_GAIN = 0.8
let machineBus: GainNode | null = null
let floorBus: GainNode | null = null
let lobbyBus: GainNode | null = null
/** made the first time you go through the door */
let backBus: GainNode | null = null
/** where the sound being made right now goes; see playInto */
let target: AudioNode | null = null
/** making a lobby sound: the crowd switch rules it, not the machine switch */
let ambient = false

let ctx: AudioContext | null = null
// Reactive so cabinet mute buttons (label + aria-pressed) track it live;
// seeded from localStorage so the choice survives a revisit.
const muted = ref(loadMuted(MUTE_KEY))
const floorMuted = ref(loadMuted(FLOOR_MUTE_KEY))

function loadMuted(key: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

/** True when the OS asks for reduced motion — fanfares shorten. */
export function reducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Create/resume the AudioContext from a user gesture. Safe to call repeatedly. */
export function unlockAudio(): void {
  if (typeof window === 'undefined') return
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    if (ctx === null) {
      ctx = new Ctor()
      buildMix(ctx)
    }
    // not just 'suspended': an iPhone calls it 'interrupted' after a call or a locked screen
    if (ctx.state !== 'running') void ctx.resume()
    // The gesture that unlocks the context also pays for the sampled stings, so
    // the boot doesn't. Idempotent, fire-and-forget; failures are swallowed.
    warmSamples()
    syncFloor()
  } catch { /* Web Audio unavailable — play on in silence */ }
}

/** The sound clock when last looked at, to catch one that has stopped. */
let clock: { sound: number, at: number } | null = null
function readClock(): void {
  clock = ctx?.state === 'running' ? { sound: ctx.currentTime, at: performance.now() } : null
}

/**
 * Call on every tap and key. A phone can take the sound away at any time (a call, a
 * locked screen, another app), and often gives it back only for a touch. An iPhone may
 * also say it is running when it has frozen: then the clock stands still, and only
 * stopping and starting it again helps.
 */
export function wakeAudio(): void {
  if (ctx === null || ctx.state !== 'running') {
    unlockAudio()
    clock = null
    return
  }
  if (clock !== null && performance.now() - clock.at < 300) return // too soon to tell
  if (clock !== null && ctx.currentTime === clock.sound) {
    void ctx.suspend()
    void ctx.resume()
    clock = null
    return
  }
  readClock()
}

/** The loudest input the peak curve can take; a wave shaper only reads -1 to 1. */
const PEAK_RANGE = 4
/** Below this a sound passes through untouched. */
const PEAK_KNEE = 0.8
const PEAK_CEILING = 0.98

/** What a sample at `x` comes out as: itself, or eased toward the ceiling. */
export function roundPeak(x: number): number {
  const size = Math.abs(x)
  if (size <= PEAK_KNEE) return x
  const room = PEAK_CEILING - PEAK_KNEE
  return Math.sign(x) * (PEAK_KNEE + room * Math.tanh((size - PEAK_KNEE) / room))
}
function peakCurve(): Float32Array<ArrayBuffer> {
  const n = 8193
  return Float32Array.from({ length: n }, (_, i) => roundPeak((i / (n - 1) * 2 - 1) * PEAK_RANGE))
}

/** where every room and machine meets */
let roomOut: AudioNode | null = null
function buildMix(c: AudioContext): void {
  const limiter = c.createDynamicsCompressor()
  limiter.threshold.value = -10
  limiter.knee.value = 6
  limiter.ratio.value = 20
  limiter.attack.value = 0.002
  limiter.release.value = 0.12
  machineBus = c.createGain()
  machineBus.gain.value = muted.value ? 0 : MACHINE_GAIN
  machineBus.connect(limiter)
  floorBus = c.createGain()
  floorBus.gain.value = 0
  floorBus.connect(limiter)
  lobbyBus = c.createGain()
  lobbyBus.gain.value = 0
  lobbyBus.connect(limiter)
  // The limiter needs a moment to react, so the first instant of a big hit gets past
  // it over full volume and crackles. This rounds off those peaks and nothing else.
  const halve = c.createGain()
  halve.gain.value = 1 / PEAK_RANGE
  const rounder = c.createWaveShaper()
  rounder.curve = peakCurve()
  limiter.connect(halve)
  roomOut = limiter
  halve.connect(rounder)
  rounder.connect(c.destination)
}

/** A private channel for music, so it can be cut off in one move. Null when silent. */
export function openChannel(vol = 1): GainNode | null {
  if (!live()) return null
  const g = ctx!.createGain()
  g.gain.value = vol
  g.connect(machineBus!)
  return g
}
export function closeChannel(g: GainNode, fade = 0.06): void {
  g.gain.setTargetAtTime(0, ctx!.currentTime, fade / 3)
  setTimeout(() => g.disconnect(), fade * 1000 + 60)
}
/** Everything `make` plays goes to this channel. */
export function playInto(g: GainNode, make: () => void): void {
  target = g
  try {
    make()
  } finally {
    target = null
  }
}

// ── The casino floor: a recorded crowd, looped under everything ─────────────
let floorBuffer: AudioBuffer | null = null
let floorSource: AudioBufferSourceNode | null = null
let floorLoading = false
let onFloor = false
let inLobby = false
let inBack = false
let lobbyCrowd: AudioBufferSourceNode | null = null
let lobbyTimer: ReturnType<typeof setTimeout> | null = null

/** Pages where the casino is around you: the floor, the back room and every machine. */
export function setOnFloor(here: boolean, lobby = false, back = false): void {
  onFloor = here
  inLobby = here && lobby
  inBack = here && back
  syncFloor()
}
export function isFloorMuted(): boolean {
  return floorMuted.value
}
export function setFloorMuted(on: boolean): void {
  floorMuted.value = on
  remember(FLOOR_MUTE_KEY, on)
  syncFloor()
}
/** Don't play to an empty room. */
export function setPageHidden(hidden: boolean): void {
  if (ctx === null) return
  if (hidden) void ctx.suspend()
  else void ctx.resume()
  clock = null
}

function syncFloor(): void {
  if (ctx === null || floorBus === null) return
  const wanted = onFloor && !floorMuted.value
  const lobby = wanted && inLobby
  floorBus.gain.setTargetAtTime(wanted && !inBack ? (lobby ? LOBBY_CROWD_GAIN : FLOOR_GAIN) : 0, ctx.currentTime, wanted ? 0.5 : 0.12)
  lobbyBus?.gain.setTargetAtTime(lobby ? LOBBY_GAIN : 0, ctx.currentTime, lobby ? 0.5 : 0.2)
  if (wanted && inBack) buildBackRoom(ctx)
  backBus?.gain.setTargetAtTime(wanted && inBack ? BACK_ROOM_GAIN : 0, ctx.currentTime, wanted ? 0.5 : 0.12)
  if (lobby) openLobby(ctx)
  else closeLobby()
  if (!wanted || floorSource !== null) return
  if (floorBuffer === null) {
    void loadFloor(ctx)
    return
  }
  floorSource = ctx.createBufferSource()
  floorSource.buffer = floorBuffer
  floorSource.loop = true
  floorSource.connect(floorBus)
  if (wallIn !== null) floorSource.connect(wallIn)
  floorSource.start()
}

// ── The back room: the same crowd through the wall ──────────────────────────
let wallIn: BiquadFilterNode | null = null
function buildBackRoom(c: AudioContext): void {
  if (backBus !== null) return
  backBus = c.createGain()
  backBus.gain.value = 0
  backBus.connect(roomOut!)
  const filter = (type: BiquadFilterType, freq: number): BiquadFilterNode => {
    const f = c.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    return f
  }
  // With the high voices gone, the crowd's slow swells sound like surf. This
  // leveller moves slowly enough to flatten them and nothing else.
  const level = c.createDynamicsCompressor()
  level.threshold.value = -36
  level.ratio.value = 12
  level.attack.value = 0.2
  level.release.value = 1
  wallIn = filter('highpass', 110)
  wallIn.connect(filter('lowpass', 700)).connect(filter('lowpass', 900)).connect(level).connect(backBus)
  floorSource?.connect(wallIn)
}

// ── The lobby: a bigger room, with machines playing across it ───────────────
const LOBBY_SECOND = 0.5
let lobbyVol: GainNode | null = null
function openLobby(c: AudioContext): void {
  // the same crowd from another part of the tape, slower and so deeper
  if (lobbyVol !== null) lobbyVol.gain.value = inBack ? 0 : LOBBY_SECOND
  if (!inBack && lobbyCrowd === null && floorBuffer !== null) {
    lobbyCrowd = c.createBufferSource()
    lobbyCrowd.buffer = floorBuffer
    lobbyCrowd.loop = true
    lobbyCrowd.playbackRate.value = 0.86
    lobbyVol = c.createGain()
    lobbyVol.gain.value = LOBBY_SECOND
    lobbyCrowd.connect(lobbyVol).connect(lobbyBus!)
    lobbyCrowd.start(0, floorBuffer.duration / 2)
  }
  lobbyTimer ??= setTimeout(playAcrossTheRoom, 400)
}
function closeLobby(): void {
  if (lobbyTimer !== null) clearTimeout(lobbyTimer)
  lobbyTimer = null
}
function playAcrossTheRoom(): void {
  const c = ctx!
  const { play, seconds, wait } = inBack ? nextBackRoomSound() : nextLobbySound()
  if (c.state === 'running') {
    // further away is quieter and duller, and everything has a little echo
    const far = Math.random()
    const dull = c.createBiquadFilter()
    dull.type = 'lowpass'
    dull.frequency.value = 6500 - far * 4800
    const pan = c.createStereoPanner()
    pan.pan.value = Math.random() * 1.7 - 0.85
    const echo = c.createDelay(0.5)
    echo.delayTime.value = 0.09 + far * 0.12
    const echoVol = c.createGain()
    echoVol.gain.value = 0.25 + far * 0.2
    const channel = c.createGain()
    channel.gain.value = LOBBY_MACHINE_GAIN * (1 - far * 0.6)
    channel.connect(dull).connect(pan).connect(lobbyBus!)
    dull.connect(echo).connect(echoVol).connect(pan)
    echoVol.connect(echo)
    ambient = true
    try {
      playInto(channel, play)
    } finally {
      ambient = false
    }
    setTimeout(() => {
      channel.disconnect()
      pan.disconnect()
      echoVol.disconnect()
    }, seconds * 1000 + 1500)
  }
  lobbyTimer = setTimeout(playAcrossTheRoom, wait * 1000)
}

async function loadFloor(c: AudioContext): Promise<void> {
  if (floorLoading) return
  floorLoading = true
  try {
    const res = await fetch('/audio/casino-floor.m4a')
    if (!res.ok) return
    floorBuffer = await c.decodeAudioData(await res.arrayBuffer())
    syncFloor()
  } catch {
    /* offline or undecodable: the machines still play */
  } finally {
    floorLoading = false
  }
}

export function setMuted(on: boolean): void {
  muted.value = on
  // cuts off anything already playing, too
  if (ctx !== null) machineBus?.gain.setTargetAtTime(on ? 0 : MACHINE_GAIN, ctx.currentTime, 0.02)
  remember(MUTE_KEY, on)
}
function remember(key: string, on: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, on ? '1' : '0')
  } catch { /* storage unavailable (private mode) — session-only mute */ }
}

export function isMuted(): boolean {
  return muted.value
}

/** True when a sound may actually play right now. */
function live(): boolean {
  return (ambient || !muted.value) && ctx !== null && ctx.state === 'running'
}

/** A single oscillator note with an attack/decay envelope; optional pitch glide. */
export function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0, glideTo: number | null = null): void {
  if (!live()) return
  const c = ctx!
  const t = c.currentTime + delay
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (glideTo !== null) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur * 0.2))
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain).connect(target ?? machineBus!)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}

/** Filtered white-noise burst — clinks, shatters, thunks. */
export function noiseBurst(dur: number, vol: number, filter: BiquadFilterType, freq: number, q = 1, delay = 0): void {
  if (!live()) return
  const c = ctx!
  const t = c.currentTime + delay
  const frames = Math.max(1, Math.floor(c.sampleRate * dur))
  const buffer = c.createBuffer(1, frames, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames)
  const src = c.createBufferSource()
  src.buffer = buffer
  const biq = c.createBiquadFilter()
  biq.type = filter
  biq.frequency.value = freq
  biq.Q.value = q
  const gain = c.createGain()
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(biq).connect(gain).connect(target ?? machineBus!)
  src.start(t)
  src.stop(t + dur + 0.02)
}

/** What a turning reel sounds like: a ratchet, over the hum of whatever turns it. */
export interface ReelNoise {
  /** ratchet clicks a second, and how high they ring */
  clicks: number
  pitch: number
  /** how fast each click dies; higher is drier */
  dry: number
  /** the motor under it, in whole Hz so the loop has no seam */
  hum: number
  humVol: number
  vol: number
  /** how much of each click is noise rather than note, 0 to 1 */
  noise?: number
  /** each click's note slides, in Hz per second */
  bend?: number
  /** worn out: uneven clicks, loose teeth, a grinding motor and a dry bearing */
  worn?: Wear
}
/** How a machine has aged. No two have aged the same way. */
export interface Wear {
  /** how far each click strays from its beat, and how often a loose tooth hits twice: 0 to 1 */
  uneven: number
  loose: number
  /** the grinding under it */
  grit: number
  /** the dry bearing: [start, length, pitch, how far it bends, loudness], in seconds and Hz */
  squeaks: readonly (readonly [number, number, number, number, number])[]
  /** a loose tin panel, buzzing this many times a second (whole, so the loop has no seam) */
  panel?: number
}
const reelBuffers = new WeakMap<ReelNoise, AudioBuffer>()
function reelBuffer(c: AudioContext, s: ReelNoise): AudioBuffer {
  const made = reelBuffers.get(s)
  if (made !== undefined) return made
  const rate = c.sampleRate
  const buffer = c.createBuffer(1, rate, rate) // one second, looped
  const data = buffer.getChannelData(0)
  if (s.worn) {
    wornReel(data, rate, s, s.worn)
    reelBuffers.set(s, buffer)
    return buffer
  }
  const noise = s.noise ?? 0.5
  for (let i = 0; i < rate; i++) {
    const t = i / rate
    const since = (t * s.clicks % 1) / s.clicks // seconds since the last click
    const click = 1.2 * ((1 - noise) * Math.sin(2 * Math.PI * (s.pitch + (s.bend ?? 0) * since / 2) * since) + noise * (Math.random() * 2 - 1)) * Math.exp(-since * s.dry)
    const motor = Math.sin(2 * Math.PI * s.hum * t) + 0.5 * Math.sin(4 * Math.PI * s.hum * t) + 0.3 * Math.sin(6 * Math.PI * s.hum * t)
    data[i] = click + motor * s.humVol
  }
  reelBuffers.set(s, buffer)
  return buffer
}

/** One second of a reel that has had fifty years of use. */
function wornReel(data: Float32Array, rate: number, s: ReelNoise, w: Wear): void {
  const n = data.length
  // the motor grinds: a hum that wavers, with grit in it
  let grit = 0
  for (let i = 0; i < n; i++) {
    const t = i / rate
    grit += ((Math.random() * 2 - 1) - grit) * 0.09
    const strain = 1 + 0.5 * Math.sin(2 * Math.PI * 3 * t)
    const motor = Math.sin(2 * Math.PI * s.hum * t) + 0.6 * Math.sin(4 * Math.PI * s.hum * t) + 0.45 * Math.sin(10 * Math.PI * s.hum * t)
    data[i] = (motor * s.humVol + grit * w.grit) * strain
    if (w.panel !== undefined) data[i]! += (Math.random() * 2 - 1) * Math.max(0, Math.sin(2 * Math.PI * w.panel * t)) ** 8 * 0.3
  }
  // no two teeth on the ratchet are the same: early, late, chipped, or loose enough to hit twice
  const hit = (at: number, vol: number, pitch: number): void => {
    for (let j = 0; j < rate * 0.09; j++) {
      const t = j / rate
      const i = (Math.floor(at * rate) + j) % n // wraps, so the loop has no seam
      const wood = Math.sin(2 * Math.PI * pitch * t) + 0.5 * Math.sin(2 * Math.PI * pitch * 2.76 * t)
      data[i] = data[i]! + (0.6 * wood + 0.9 * (Math.random() * 2 - 1) * Math.exp(-t * 160)) * Math.exp(-t * s.dry) * vol
    }
  }
  for (let k = 0; k < s.clicks; k++) {
    const at = (k + 0.5 + (Math.random() - 0.5) * w.uneven) / s.clicks
    hit(at, 0.55 + Math.random() * 0.75, s.pitch * (0.86 + Math.random() * 0.3))
    if (Math.random() < w.loose) hit(at + 0.018 + Math.random() * 0.016, 0.45, s.pitch * 2.3)
  }
  // the bearing wants oil
  for (const [from, len, pitch, bend, vol] of w.squeaks) {
    let phase = 0
    for (let i = Math.floor(from * rate); i < Math.min(n, (from + len) * rate); i++) {
      const p = (i / rate - from) / len
      phase += 2 * Math.PI * (pitch + bend * Math.sin(Math.PI * p) + 60 * (Math.random() - 0.5)) / rate
      data[i] = data[i]! + (Math.sin(phase) + 0.5 * Math.sin(2 * phase)) * Math.sin(Math.PI * p) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 41 * p)) * vol
    }
  }
  for (let i = 0; i < n; i++) data[i] = Math.tanh(data[i]! * 1.7) * 0.85 // an old case, rattling at the seams
}

/** One reel turning, until the returned function stops it. Null when silent. */
export function startReelNoise(s: ReelNoise, reel: number): (() => void) | null {
  if (!live()) return null
  const c = ctx!
  const src = c.createBufferSource()
  src.buffer = reelBuffer(c, s)
  src.loop = true
  const full = 1 + reel * 0.045 // no two reels turn at quite the same speed
  src.playbackRate.setValueAtTime(full * 0.35, c.currentTime)
  src.playbackRate.linearRampToValueAtTime(full, c.currentTime + 0.25)
  const gain = c.createGain()
  gain.gain.setValueAtTime(0, c.currentTime)
  gain.gain.linearRampToValueAtTime(s.vol, c.currentTime + 0.06)
  src.connect(gain).connect(machineBus!)
  src.start(0, reel * 0.137 % 1)
  return () => {
    const t = c.currentTime
    src.playbackRate.cancelScheduledValues(t)
    src.playbackRate.setTargetAtTime(full * 0.3, t, 0.05)
    gain.gain.cancelScheduledValues(t)
    gain.gain.setTargetAtTime(0, t, 0.035)
    src.stop(t + 0.3)
  }
}

// ── Coins ───────────────────────────────────────────────────────────────────
// A coin is a small steel plate: a sharp tick, then a few notes that don't
// belong to one scale and die at different speeds. It bounces before it lies
// still, and the metal pan under it booms. A handful of takes are made once and
// replayed at slightly different speeds, so a long pour costs almost nothing.
const COIN_TAKES = 7
let coinBuffers: AudioBuffer[] | null = null
function coinTake(c: AudioContext, take: number): AudioBuffer {
  const rate = c.sampleRate
  const buffer = c.createBuffer(1, Math.floor(rate * 0.5), rate)
  const data = buffer.getChannelData(0)
  const base = 2350 + take * 173
  const notes = [[1, 1, 13], [1.51, 0.75, 17], [2.27, 0.55, 24], [2.98, 0.35, 34], [0.43, 0.3, 40]] as const
  const gap = 0.055 + take * 0.009
  for (const [at, vol, bright] of [[0, 1, 1], [gap, 0.5, 1.03], [gap * 1.7, 0.28, 0.98], [gap * 2.1, 0.15, 1.05]] as const) {
    for (let i = Math.floor(at * rate); i < data.length; i++) {
      const t = i / rate - at
      let v = (Math.random() * 2 - 1) * Math.exp(-t * 900) * 0.8
      for (const [ratio, amp, die] of notes) v += Math.sin(2 * Math.PI * base * ratio * bright * t) * amp * Math.exp(-t * die) * 0.4
      v += (Math.sin(2 * Math.PI * 310 * t) + 0.6 * Math.sin(2 * Math.PI * 527 * t)) * Math.exp(-t * 38) * 0.35 // the pan
      data[i] = data[i]! + v * vol
    }
  }
  return buffer
}

/** One coin or token landing in the metal tray. Lower `pitch` is a heavier coin. */
export function coinDrop(vol: number, pitch = 1, delay = 0): void {
  if (!live()) return
  const c = ctx!
  coinBuffers ??= Array.from({ length: COIN_TAKES }, (_, i) => coinTake(c, i))
  const src = c.createBufferSource()
  src.buffer = coinBuffers[Math.floor(Math.random() * COIN_TAKES)]!
  src.playbackRate.value = pitch * (0.92 + Math.random() * 0.16)
  const gain = c.createGain()
  gain.gain.value = vol
  src.connect(gain).connect(target ?? machineBus!)
  src.start(c.currentTime + delay)
}

/** A struck bell — a few inharmonic partials over a single chime frequency. */
export function bell(freq: number, dur: number, vol: number, delay = 0): void {
  const partials = [1, 2.01, 3.0, 4.72]
  partials.forEach((p, i) => tone(freq * p, dur * (1 - i * 0.12), vol * (0.7 ** i), 'sine', delay))
}

// An old bell: cracked, so its notes fight each other, with a loose clapper and a
// screw that buzzes. Made a few times over, so no two strikes match.
const RUST_HZ = 700
const RUST_TAKES = 5
const rustBuffers: AudioBuffer[] = []
function rustTake(c: AudioContext): AudioBuffer {
  const rate = c.sampleRate
  const buffer = c.createBuffer(1, Math.floor(rate * 1.4), rate)
  const data = buffer.getChannelData(0)
  const off = (): number => 1 + (Math.random() - 0.5) * 0.014
  const notes = [[0.5, 0.45, 4], [1, 1, 5], [1.022, 0.8, 6], [1.58, 0.6, 9], [2.24, 0.5, 13], [2.31, 0.4, 14], [3.4, 0.3, 24]]
    .map(([ratio, vol, die]) => [ratio! * off() * RUST_HZ, vol!, die!] as const)
  const buzz = 47 + Math.random() * 16
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    let v = (Math.random() * 2 - 1) * Math.exp(-t * 130) * 1.4 // the clapper
    for (const [f, vol, die] of notes) v += Math.sin(2 * Math.PI * f * t) * vol * Math.exp(-t * die) * 0.5
    const screw = Math.max(0, Math.sin(2 * Math.PI * buzz * t)) ** 6
    v += (Math.random() * 2 - 1) * screw * Math.exp(-t * 7) * 0.55
    data[i] = Math.tanh(v * 1.6) * 0.75
  }
  return buffer
}

/** A cracked old bell, struck by a tired clapper. */
export function rustyBell(freq: number, vol: number, delay = 0): void {
  if (!live()) return
  const c = ctx!
  // one new take per strike until there are enough: all at once would stutter the reels
  if (rustBuffers.length < RUST_TAKES) rustBuffers.push(rustTake(c))
  const src = c.createBufferSource()
  src.buffer = rustBuffers[Math.floor(Math.random() * rustBuffers.length)]!
  src.playbackRate.value = freq / RUST_HZ * (0.985 + Math.random() * 0.03)
  const gain = c.createGain()
  gain.gain.value = vol * (0.7 + Math.random() * 0.45)
  src.connect(gain).connect(target ?? machineBus!)
  src.start(c.currentTime + Math.max(0, delay + (Math.random() - 0.5) * 0.018))
}

// Pentatonic climb for cascade chains (each deeper tumble rings a higher note).
const PENT = [523.25, 587.33, 698.46, 783.99, 880, 1046.5, 1318.5, 1760]

/** Reels spin up. */
export function sfxWhirr(): void {
  tone(140, 0.18, 0.1, 'sawtooth')
  tone(210, 0.5, 0.08, 'sawtooth')
}

/** A reel stops / a UI click. */
export function sfxClick(): void {
  noiseBurst(0.05, 0.6, 'bandpass', 2200, 2)
  tone(1400, 0.05, 0.3, 'triangle')
}

/** A win at the given 1-based chain level — pentatonic chime + coin clink. */
export function sfxWin(chain = 1): void {
  const note = PENT[Math.min(chain - 1, PENT.length - 1)]!
  bell(note, 0.6, 0.16)
  noiseBurst(0.12, 0.12, 'highpass', 5000, 1, 0.02)
}

/** Symbols shatter on a tumble. */
export function sfxShatter(): void {
  noiseBurst(0.18, 0.2, 'highpass', 3000, 0.7)
  noiseBurst(0.1, 0.12, 'bandpass', 1400, 3, 0.03)
}

/** New symbols drop in. */
export function sfxDrop(): void {
  tone(90, 0.12, 0.3, 'triangle')
  noiseBurst(0.06, 0.25, 'lowpass', 600, 1, 0.02)
}

/** A rubber stamp hitting the page. */
export function sfxStamp(delay = 0): void {
  tone(120, 0.2, 0.4, 'sine', delay, 45)
  noiseBurst(0.12, 0.5, 'lowpass', 700, 1, delay)
}

/** A trophy: three quick rising notes and a sparkle, unlike anything a machine plays. */
export function sfxTrophy(): void {
  [659.25, 987.77, 1318.5].forEach((f, i) => bell(f, 0.8, 0.13, i * 0.09))
  noiseBurst(0.25, 0.06, 'highpass', 6000, 1, 0.2)
}

/** The Grand fanfare — an ascending pentatonic run, shortened under reduced-motion. */
export function sfxJackpot(): void {
  const notes = reducedMotion() ? PENT.slice(0, 4) : PENT
  notes.forEach((f, i) => bell(f, 0.7, 0.18, i * 0.12))
  tone(130.81, reducedMotion() ? 0.5 : 1.2, 0.06, 'sawtooth')
}

/** CASCADE! — a big escalating riser + double bell + sub boom + sparkle, bigger per chain. */
export function sfxCascade(chain = 2): void {
  if (!live()) return
  const c = ctx!
  const t = c.currentTime
  // rising whoosh
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'sawtooth'
  const base = 160 + chain * 45
  osc.frequency.setValueAtTime(base, t)
  osc.frequency.exponentialRampToValueAtTime(base * 4, t + 0.5)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.09, t + 0.1)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
  osc.connect(g).connect(target ?? machineBus!)
  osc.start(t)
  osc.stop(t + 0.6)
  // big double bell hit on top (climbs with the chain)
  const note = PENT[Math.min(chain - 1, PENT.length - 1)]!
  bell(note * 1.5, 0.8, 0.22, 0.12)
  bell(note, 0.95, 0.18, 0.12)
  // sub boom + sparkle sweep
  tone(68, 0.55, 0.13, 'sine', 0.1)
  noiseBurst(0.32, 0.12, 'bandpass', 4200, 2, 0.14)
}

// ── Sampled one-shots — recorded stings ─────────────────────
//
// Apart from the casino crowd, everything above this line is synthesized. These
// three are recorded stings
// (Floraphonic via Pixabay — see public/audio/CREDITS.md) that take over at the
// two moments the spectacle peaks: a feature arming, and a jackpot landing. The
// rest of every cabinet stays synth.
//
// They are fetch()ed and decoded through Web Audio, so the CSP directive that
// actually authorizes them is `connect-src 'self'` — NOT media-src (that governs
// <audio>/<video> elements, which this app doesn't use). Both are same-origin and
// already allowed. Fetched and decoded LAZILY — never on boot — and warmed on the
// first user gesture, so a sting is already in memory before it is ever asked for.
//
// A missing or undecodable file must never mean SILENCE: playSampleNow() reports
// false and the caller sings its synth fanfare instead. The samples are a
// sweetener on top of a cabinet that can always speak for itself.

export type SampleName = 'bonus-1' | 'bonus-2' | 'jackpot'

const SAMPLE_URL: Record<SampleName, string> = {
  'bonus-1': '/audio/bonus-1.mp3',
  'bonus-2': '/audio/bonus-2.mp3',
  'jackpot': '/audio/jackpot.mp3'
}

const decoded = new Map<SampleName, AudioBuffer>()
const loading = new Set<SampleName>()

function loadSample(name: SampleName): void {
  if (ctx === null || decoded.has(name) || loading.has(name)) return
  loading.add(name)
  const c = ctx
  void (async () => {
    try {
      const res = await fetch(SAMPLE_URL[name])
      if (!res.ok) return
      decoded.set(name, await c.decodeAudioData(await res.arrayBuffer()))
    } catch {
      /* missing, offline, or undecodable — the synth fanfare covers for it */
    } finally {
      loading.delete(name)
    }
  })()
}

/**
 * Pull the stings into memory. Called from unlockAudio(), so the first gesture
 * pays for them rather than the boot — and by the time a feature arms, the sound
 * is ready to fire on the same frame.
 */
export function warmSamples(): void {
  if (ctx === null) return
  for (const name of Object.keys(SAMPLE_URL) as SampleName[]) loadSample(name)
}

/**
 * Play a recorded sting NOW. Returns false — having kicked off a background load
 * for next time — when it cannot: muted, still locked, or not yet decoded.
 * Callers MUST read false as "sing the synth instead", so a cold cache or a
 * broken asset degrades to the old fanfare rather than to silence.
 */
export function playSampleNow(name: SampleName, vol = 0.5): boolean {
  if (!live()) return false
  const buf = decoded.get(name)
  if (buf === undefined) {
    loadSample(name)
    return false
  }
  const c = ctx!
  const src = c.createBufferSource()
  const gain = c.createGain()
  src.buffer = buf
  gain.gain.value = vol
  src.connect(gain).connect(target ?? machineBus!)
  src.start()
  return true
}
