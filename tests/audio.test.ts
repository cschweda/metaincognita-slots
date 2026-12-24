// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest'
import { watchSyncEffect } from 'vue'
import {
  unlockAudio, setMuted, isMuted,
  roundPeak, sfxWhirr, sfxClick, sfxWin, sfxShatter, sfxDrop, sfxJackpot
} from '../app/utils/audio'

/**
 * The synth must be SSR/test-safe: with no AudioContext (server, happy-dom,
 * pre-unlock) every play function is a silent no-op and never throws.
 */
describe('audio synth', () => {
  it('mute toggle round-trips', () => {
    setMuted(true)
    expect(isMuted()).toBe(true)
    setMuted(false)
    expect(isMuted()).toBe(false)
  })

  it('mute is reactive: an effect tracking isMuted() re-runs on setMuted', () => {
    setMuted(false)
    const seen: boolean[] = []
    const stop = watchSyncEffect(() => seen.push(isMuted()))
    setMuted(true)
    setMuted(false)
    stop()
    // A non-reactive flag leaves the cabinet's 🔊/🔇 label and aria-pressed stale.
    expect(seen).toEqual([false, true, false])
  })

  it('mute persists across visits (fresh module reads it back)', async () => {
    setMuted(true)
    vi.resetModules()
    const fresh = await import('../app/utils/audio')
    expect(fresh.isMuted()).toBe(true)
    fresh.setMuted(false)
    setMuted(false)
  })

  it('every sfx is a safe no-op without an unlocked context', () => {
    expect(() => {
      unlockAudio()
      sfxWhirr()
      sfxClick()
      sfxWin(1)
      sfxWin(8)
      sfxShatter()
      sfxDrop()
      sfxJackpot()
    }).not.toThrow()
  })
})

describe('synth primitives (exported for the sound bank)', () => {
  it('tone/noiseBurst/bell/reducedMotion are exported and headless-safe (no ctx → no-op, never throw)', async () => {
    const audio = await import('../app/utils/audio')
    expect(typeof audio.tone).toBe('function')
    expect(typeof audio.noiseBurst).toBe('function')
    expect(typeof audio.bell).toBe('function')
    expect(typeof audio.reducedMotion).toBe('function')
    expect(() => audio.tone(440, 0.1, 0.1)).not.toThrow()
    expect(() => audio.tone(300, 0.3, 0.05, 'sine', 0, 900)).not.toThrow() // glide variant
    expect(() => audio.noiseBurst(0.1, 0.1, 'lowpass', 300)).not.toThrow()
    expect(() => audio.bell(660, 0.4, 0.1)).not.toThrow()
    expect(audio.reducedMotion()).toBe(false) // happy-dom matchMedia: matches=false
  })
})

describe('roundPeak', () => {
  it('leaves everything under the knee exactly as it was', () => {
    for (const x of [0, 0.01, -0.3, 0.8, -0.8]) expect(roundPeak(x)).toBe(x)
  })
  it('keeps the loudest hits under full volume, and never folds them over', () => {
    let last = 0
    for (let x = 0; x <= 4; x += 0.01) {
      const y = roundPeak(x)
      expect(y).toBeGreaterThanOrEqual(last)
      expect(y).toBeLessThan(0.981)
      expect(roundPeak(-x)).toBeCloseTo(-y, 12)
      last = y
    }
  })
})
