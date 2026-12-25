// app/utils/lobbyMachines.ts
// The machines you hear across the room in the lobby: chimes, reels, coins, and
// once in a while somebody else's jackpot. Nothing repeats on a loop. Each sound is
// made on the spot, at its own distance and side of the room.
import { bell, coinDrop, noiseBurst, playSampleNow, tone } from '~/utils/audio'

const any = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!
const between = (lo: number, hi: number): number => lo + Math.random() * (hi - lo)

// one key for the whole room, as casinos tune theirs, so it never turns sour
const NOTES = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5]

/** A modern machine playing its little tune. */
function chimes(): void {
  const gap = between(0.09, 0.17)
  let at = Math.floor(between(2, 7))
  for (let i = 0; i < between(6, 14); i++) {
    bell(NOTES[at]!, 0.5, 0.11, i * gap)
    at = Math.min(NOTES.length - 1, Math.max(0, at + any([-2, -1, 1, 1, 2, 3])))
  }
}
/** Coins falling into a steel tray. */
function pour(): void {
  const coins = between(10, 32)
  const pitch = between(0.7, 1)
  for (let i = 0, t = 0; i < coins; i++, t += between(0.04, 0.12)) coinDrop(between(0.1, 0.22), pitch, t)
}
/** An old machine: the handle, then the reels landing one by one. */
function reels(): void {
  noiseBurst(0.09, 0.5, 'lowpass', 500)
  for (let i = 0; i < 26; i++) noiseBurst(0.02, 0.2, 'bandpass', 1900, 3, 0.2 + i * 0.06)
  for (let i = 0; i < 3; i++) {
    noiseBurst(0.06, 0.55, 'bandpass', 750, 1.5, 0.95 + i * 0.4)
    tone(120, 0.09, 0.2, 'triangle', 0.95 + i * 0.4)
  }
}
/** A few credits counting up. */
function countUp(): void {
  const base = any(NOTES.slice(4, 9))
  for (let i = 0; i < between(8, 22); i++) tone(base * (1 + i * 0.012), 0.06, 0.07, 'square', i * 0.075)
}
/** Somebody hit it: the bell on top of the machine, and their coins. */
function jackpot(): void {
  playSampleNow('jackpot', 0.35)
  for (let i = 0; i < 54; i++) bell(i % 2 ? 1720 : 1860, 0.16, 0.06, i * 0.065)
  for (let i = 0, t = 1.2; i < 36; i++, t += between(0.05, 0.12)) coinDrop(between(0.1, 0.2), 0.85, t)
}

/** The next thing heard, how long its channel must stay open, and the wait after it. */
export function nextLobbySound(roll = Math.random()): { play: () => void, seconds: number, wait: number } {
  const wait = between(0.35, 1.5)
  if (roll < 0.03) return { play: jackpot, seconds: 8, wait: 2 }
  if (roll < 0.42) return { play: chimes, seconds: 4, wait }
  if (roll < 0.62) return { play: pour, seconds: 5, wait }
  if (roll < 0.82) return { play: reels, seconds: 3, wait }
  return { play: countUp, seconds: 3, wait }
}

// ── The back room: nothing electronic, and an organ nobody has tuned ────────
const CHORDS = [[146.8, 220, 261.6, 349.2], [196, 246.9, 293.7, 349.2], [130.8, 196, 246.9, 329.6], [110, 196, 261.6, 329.6]]
let chord = 0
/** Two slow bars from the lounge, a little flat. */
function organ(): void {
  for (let bar = 0; bar < 2; bar++) {
    for (const note of CHORDS[chord++ % CHORDS.length]!) {
      tone(note * 0.985, 3.4, 0.05, 'triangle', bar * 3)
      tone(note * 1.974, 3.2, 0.018, 'sine', bar * 3)
    }
  }
}
/** The next thing heard in the back room. The gaps are longer: it is nearly empty. */
export function nextBackRoomSound(roll = Math.random()): { play: () => void, seconds: number, wait: number } {
  if (roll < 0.5) return { play: organ, seconds: 7, wait: 6 }
  if (roll < 0.8) return { play: reels, seconds: 3, wait: between(2, 4) }
  return { play: pour, seconds: 5, wait: between(2, 4) }
}
