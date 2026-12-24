import { describe, expect, it } from 'vitest'
import { initMachineState, mulberry32, spin, type SpinOutcome, type VideoMachineDef } from '../app/engine'
import { simulateMachine } from '../app/engine/simulate'
import { validateMachineDef } from '../app/engine/validate'
import { videoExactRtp } from '../app/engine/videoRtp'
import { freeWaysMoments, topWildMult } from '../app/engine/wildMults'
import { DRAGONS_HOARD } from '../app/machines/dragons-hoard'
import { THUNDERHOOF as T } from '../app/machines/thunderhoof'
import { howItPays } from '../app/utils/howItPays'
import { payTag } from '../app/utils/payTag'
import { wildMessage, wildsAtWork } from '../app/utils/wildMults'
import { summariseWins } from '../app/utils/winLines'

const free = T.freeSpins!
const WORTH: Record<string, number> = { WD: 1, W2: 2, W3: 3 }

/** The pay, found the long way: walk every route across the reels, one box per reel. */
function walkEveryWay(grid: string[][]): number {
  let total = 0
  for (const symbol of new Set(T.paytable.map(e => e.symbol))) {
    const worth = (s: string): number => s === symbol ? 1 : WORTH[s] ?? 0
    const reach = grid.findIndex(col => col.every(s => worth(s) === 0))
    const length = reach === -1 ? 5 : reach
    const pay = T.paytable.find(e => e.symbol === symbol && e.length === length)?.pay
    if (pay === undefined) continue
    const walk = (reel: number, mult: number): void => {
      if (reel === length) total += pay * mult
      else for (const s of grid[reel]!) if (worth(s) > 0) walk(reel + 1, mult * worth(s))
    }
    walk(0, 1)
  }
  const shoes = grid.filter(col => col.includes('SC')).length
  return total + (T.scatter!.pays[shoes] ?? 0) * 40
}

/** Plays until `n` spins of the wanted kind have landed. */
function collect(n: number, seed: number, kind: SpinOutcome['gameKind']): SpinOutcome[] {
  const rand = mulberry32(seed)
  const state = initMachineState(T)
  const out: SpinOutcome[] = []
  while (out.length < n) {
    if (kind === 'free-spin' && state.videoFeature === null) state.videoFeature = { kind: 'freeSpins', remaining: 8, multiplier: 1, coins: 40 }
    const o = spin(T, state, 40, rand)
    if (o.gameKind === kind) out.push(o)
  }
  return out
}

describe('Thunderhoof', () => {
  const exact = videoExactRtp(T, {})

  it('is valid, and its exact figures are frozen', () => {
    expect(() => validateMachineDef(T)).not.toThrow()
    expect(exact.rtpPerCoin).toBeCloseTo(0.9154909, 6)
    expect(exact.hitFrequency).toBeCloseTo(0.5974875, 6)
    const games = exact.breakdown.find(b => b.entryId === 'free-spins')!
    // a horseshoe shows on four reels, 4 of 24 stops each: three of them, or all four
    expect(games.probability).toBeCloseTo(4 * (1 / 6) ** 3 * (5 / 6) + (1 / 6) ** 4, 12)
    expect(1 / games.probability).toBeCloseTo(61.7, 1)
    expect(exact.breakdown.reduce((s, b) => s + b.contribution, 0)).toBeCloseTo(exact.rtpPerCoin, 9)
    expect(payTag(T)).toBe('1,024 WAYS')
    expect(payTag(DRAGONS_HOARD)).toBe('243 WAYS')
  })

  it('agrees with a simulation of the whole machine', () => {
    const n = 300_000
    const sim = simulateMachine(T, { spins: n, coins: 40, seed: 5, progressiveMode: 'static' })
    expect(Math.abs(sim.rtp - exact.rtpPerCoin)).toBeLessThan(3.5 * Math.sqrt(exact.variancePerCoin / n))
    expect(sim.hitFrequency).toBeCloseTo(exact.hitFrequency, 2)
  })

  it('free games worked out reel by reel match the walk through every spin', () => {
    // with multipliers of 1 a free game is a paid spin, which the full cycle covers
    const plain: VideoMachineDef = { ...T, freeSpins: { ...free, retrigger: false, wildMults: [{ symbol: 'W2', mult: 1, weight: 1 }] } }
    const got = freeWaysMoments(plain, 40)
    const none = videoExactRtp({ ...T, freeSpins: null, scatter: { ...T.scatter!, triggerCount: null } }, {})
    expect(got.mean / 40).toBeCloseTo(none.rtpPerCoin, 10)
    expect((got.meanSq - got.mean ** 2) / 1600).toBeCloseTo(none.variancePerCoin, 7)
  })

  it('the mean free game matches play', () => {
    const want = freeWaysMoments(T, 40)
    const n = 60_000
    const mean = collect(n, 71, 'free-spin').reduce((s, o) => s + o.totalPayout, 0) / n
    expect(Math.abs(mean - want.mean) / Math.sqrt((want.meanSq - want.mean ** 2) / n)).toBeLessThan(4)
  })

  it.each(['base', 'free-spin'] as const)('pays exactly what walking every way pays (%s)', (kind) => {
    for (const o of collect(4000, 9, kind)) {
      expect(o.grid.every(col => col.length === 4)).toBe(true)
      expect(o.totalPayout).toBe(walkEveryWay(o.grid))
    }
  })

  it('wilds carry a multiplier in free games only, as often as they say', () => {
    expect(collect(3000, 2, 'base').flatMap(o => o.grid.flat()).some(s => s === 'W2' || s === 'W3')).toBe(false)
    const seen = collect(20_000, 3, 'free-spin').flatMap(o => o.grid.flat())
    expect(seen).not.toContain('WD')
    const [two, three] = ['W2', 'W3'].map(w => seen.filter(s => s === w).length) as [number, number]
    const n = two + three
    expect(n).toBeGreaterThan(5000)
    expect(Math.abs(three / n - 1 / 4)).toBeLessThan(4 * Math.sqrt(3 / 16 / n))
  })

  it('knows how rare ×27 is', () => {
    const top = topWildMult(T)!
    expect(top.mult).toBe(27)
    expect(1 / top.chance).toBeCloseTo((6 * 4) ** 3, 6) // a wild shows 1 time in 6, and is a ×3 1 in 4
    expect(topWildMult(DRAGONS_HOARD)).toBeNull()
  })

  it('lights the multiplying wilds and says what they did', () => {
    const grid = [['BI', 'AA', 'KK', 'QQ'], ['W3', 'JJ', 'TT', 'SC'], ['W2', 'JJ', 'TT', 'QQ'], ['TT', 'JJ', 'EA', 'WO'], ['BI', 'BI', 'BI', 'BI']]
    const out = { machineId: T.id, gameKind: 'free-spin', coinsIn: 0, totalPayout: 72, grid, featureEvents: [], wins: [{ line: 'ways-x1', entryId: 'bi3', symbols: ['BI', 'BI', 'BI'], payCredits: 72, wildCount: 0, progressive: false }] } as unknown as SpinOutcome
    expect(wildsAtWork(out, T)).toEqual([3, 2])
    expect(wildMessage(out, T)).toBe('Free game paid 72. Sunset wilds made some ways pay ×3 and ×2: ×6 together.')
    expect(summariseWins(T, out)[0]!.cells).toEqual([{ reel: 0, row: 0 }, { reel: 1, row: 0 }, { reel: 2, row: 0 }])
    expect(summariseWins(T, out)[0]!.pluralName).toBe('Bison')
    expect(wildMessage({ ...out, wins: [] }, T)).toBeNull()
    expect(howItPays(T)!.sentence).toContain('1,024 ways')
  })

  it('refuses settings its exact math cannot cover', () => {
    expect(() => validateMachineDef({ ...T, holdAndSpin: {} as never })).toThrow()
    expect(() => validateMachineDef({ ...T, freeSpins: { ...free, wildMults: [] } })).toThrow()
    expect(() => validateMachineDef({ ...T, freeSpins: { ...free, wildMults: [{ symbol: 'BI', mult: 2, weight: 1 }] } })).toThrow()
    expect(() => validateMachineDef({ ...T, freeSpins: { ...free, wildMults: [{ symbol: 'W2', mult: 1.5, weight: 1 }] } })).toThrow()
    const close = T.strips.map(s => [...s])
    close[0]![11] = 'SC' // three stops from the other horseshoe: two could show at once
    expect(() => validateMachineDef({ ...T, strips: close })).toThrow()
  })
})
