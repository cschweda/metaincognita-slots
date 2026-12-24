import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FLOOR } from '../app/machines'
import * as audio from '../app/utils/audio'
import { callOut, celebrate, insertCoins, OWN_REELS, startReels, startSpinTune, stopReel, stopTune, TUNES } from '../app/utils/machineMusic'

vi.mock('../app/utils/audio', () => ({
  tone: vi.fn(),
  startReelNoise: vi.fn(() => null),
  noiseBurst: vi.fn(),
  coinDrop: vi.fn(),
  bell: vi.fn(),
  rustyBell: vi.fn(),
  reducedMotion: vi.fn(() => false),
  openChannel: vi.fn(() => ({})),
  closeChannel: vi.fn(),
  playInto: vi.fn((_g: unknown, make: () => void) => make())
}))
const VINTAGE = ['big-lulu', 'series-e-3line', 'series-e-multiplier']
const notes = () => vi.mocked(audio.tone).mock.calls.length
/** when the last sound of everything played so far starts */
const lastAt = () => Math.max(...vi.mocked(audio.tone).mock.calls.map(c => c[4] ?? 0), ...vi.mocked(audio.bell).mock.calls.map(c => c[3] ?? 0))

describe('machine music', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })
  afterEach(() => {
    stopTune()
    vi.useRealTimers()
  })

  it('every machine has a tune of its own, except the vintage ones', () => {
    const spins = FLOOR.filter(m => !VINTAGE.includes(m.id)).map((m) => {
      expect(TUNES[m.id], m.id).toBeDefined()
      expect(TUNES[m.id]!.spin, m.id).toHaveLength(16)
      expect(TUNES[m.id]!.bass, m.id).toHaveLength(16)
      return TUNES[m.id]!.spin.join()
    })
    expect(new Set(spins).size).toBe(spins.length)
    for (const id of VINTAGE) expect(TUNES[id]).toBeUndefined()
  })

  it('loops until it is stopped', () => {
    startSpinTune('potion-party')
    const first = notes()
    expect(first).toBeGreaterThan(10)
    vi.advanceTimersByTime(4000)
    const later = notes()
    expect(later).toBeGreaterThan(first)
    stopTune()
    vi.advanceTimersByTime(10_000)
    expect(notes()).toBe(later)
  })

  it('celebrates longer for more, and not at all for nothing', () => {
    celebrate('potion-party', 'none', 0)
    expect(notes()).toBe(0)
    const lengths = (['small', 'medium', 'big', 'huge'] as const).map((tier) => {
      vi.clearAllMocks()
      celebrate('potion-party', tier, 40)
      return lastAt()
    })
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b))
    expect(lengths[0]).toBeLessThan(1.5)
    expect(lengths[3]).toBeGreaterThan(8)
  })

  it('a vintage machine pays in coins and bells, and never calls out', () => {
    startSpinTune('series-e-3line')
    callOut('series-e-3line')
    expect(notes()).toBe(0)
    celebrate('series-e-3line', 'medium', 6)
    expect(vi.mocked(audio.rustyBell)).toHaveBeenCalled()
  })

  it('drops a coin in the tray for every credit paid, on every machine', () => {
    const coins = vi.mocked(audio.coinDrop)
    for (const m of FLOOR) {
      coins.mockClear()
      celebrate(m.id, 'medium', 6)
      expect(coins, m.id).toHaveBeenCalledTimes(6)
    }
    coins.mockClear()
    celebrate('series-e-3line', 'huge', 5000) // a jackpot pours, but not five thousand voices
    expect(coins.mock.calls.length).toBeGreaterThan(80)
    expect(coins.mock.calls.length).toBeLessThanOrEqual(130)
    for (const [vol, , delay] of coins.mock.calls) {
      expect(vol).toBeLessThan(0.2)
      expect(delay).toBeGreaterThanOrEqual(0)
    }
  })

  it('drops the bet in, three coins at most, and none for a free game', () => {
    insertCoins('wonder-wheel', 25)
    expect(vi.mocked(audio.coinDrop)).toHaveBeenCalledTimes(3)
    vi.clearAllMocks()
    insertCoins('wonder-wheel', 0)
    expect(vi.mocked(audio.coinDrop)).not.toHaveBeenCalled()
  })

  it('gives every reel its own noise, which stops when that reel does', () => {
    const stops: ReturnType<typeof vi.fn>[] = []
    vi.mocked(audio.startReelNoise).mockImplementation(() => {
      const stop = vi.fn()
      stops.push(stop)
      return stop
    })
    startReels('bally-em', 5)
    expect(stops).toHaveLength(5)
    stopReel(0)
    stopReel(0)
    expect(stops.map(s => s.mock.calls.length)).toEqual([1, 0, 0, 0, 0])
    stopTune()
    expect(stops.map(s => s.mock.calls.length)).toEqual([1, 1, 1, 1, 1])
    // every family has a reel sound, and the vintage one is its own
    const used = (f: Parameters<typeof startReels>[0]) => {
      vi.mocked(audio.startReelNoise).mockClear()
      startReels(f, 1)
      return vi.mocked(audio.startReelNoise).mock.calls[0]![0]
    }
    expect(new Set([used('bally-em'), used('stepper'), used('video'), used('pachislo')]).size).toBe(4)
  })

  it('wears every vintage machine down in its own way, and no modern one', () => {
    const reel = vi.mocked(audio.startReelNoise)
    const used = (id: string, family: Parameters<typeof startReels>[0]) => {
      reel.mockClear()
      startReels(family, 1, id)
      return reel.mock.calls[0]![0]
    }
    for (const m of FLOOR) expect(used(m.id, m.family).worn !== undefined, m.id).toBe(VINTAGE.includes(m.id))
    expect(new Set(VINTAGE.map(id => JSON.stringify(used(id, 'bally-em').worn))).size).toBe(3)
    // a typo here would quietly give a machine the family sound
    expect(FLOOR.map(m => m.id)).toEqual(expect.arrayContaining(Object.keys(OWN_REELS)))
    // whole numbers, or the one-second loop would click
    for (const r of Object.values(OWN_REELS)) expect([r.clicks, r.hum].every(Number.isInteger)).toBe(true)
  })

  it('never calls out over its own music', () => {
    startSpinTune('potion-party')
    const n = notes()
    callOut('potion-party')
    expect(notes()).toBe(n)
  })
})
