import { describe, expect, it } from 'vitest'
import { exactRtp, type SpinOutcome } from '../app/engine'
import { ballyAwardForLine } from '../app/engine/awards'
import { nearMisses } from '../app/engine/nearMiss'
import { simulateMachine } from '../app/engine/simulate'
import { validateMachineDef } from '../app/engine/validate'
import { BIG_LULU as LULU } from '../app/machines/big-lulu'
import { SERIES_E_3LINE } from '../app/machines/series-e-3line'
import { entryLabel } from '../app/utils/entryLabel'
import { summariseWins } from '../app/utils/winLines'

const line = (s: string) => s.split(' ')
const outcome = (symbols: string[], entryId: string): SpinOutcome =>
  ({ machineId: LULU.id, coinsIn: 1, totalPayout: 1, grid: symbols.map(s => ['BL', s, 'BL']), wins: [{ line: 'center', entryId, symbols, payCredits: 1 }] }) as unknown as SpinOutcome

describe('big-lulu', () => {
  it('is a valid machine with eight reels of 20 honest stops', () => {
    expect(() => validateMachineDef(LULU)).not.toThrow()
    const count = (r: number) => Object.fromEntries(Object.keys(LULU.symbols).map(s => [s, LULU.strips[r]!.filter(x => x === s).length]))
    expect(LULU.strips).toHaveLength(8)
    expect(count(0)).toEqual({ LU: 1, S7: 2, BE: 3, PL: 5, OR: 6, CH: 3, BL: 0 })
    for (let r = 1; r < 8; r++) expect(count(r), `reel ${r + 1}`).toEqual({ LU: 1, S7: 2, BE: 3, PL: 5, OR: 6, CH: 2, BL: 1 })
  })

  it('FROZEN: 86.167133% back, 19.7125% of pulls pay, $1,000,000 is 1 in 25,600,000,000', () => {
    const r = exactRtp(LULU)
    expect(r.rtpPerCoin).toBeCloseTo(0.861671328125, 12)
    expect(r.hitFrequency).toBeCloseTo(0.197125, 12)
    const top = r.breakdown.find(b => b.entryId === LULU.topAwardEntryId)!
    expect(1 / top.probability).toBeCloseTo(25_600_000_000, 0)
    expect(LULU.paytable[0]!.pay * LULU.denominationCents).toBe(100_000_000)
  })

  it('agrees with odds multiplied out by hand', () => {
    const chance = (sym: string, r: number) => LULU.strips[r]!.filter(s => s === sym).length / 20
    const back = LULU.paytable.reduce((sum, e) => {
      if (e.kind !== 'run') return sum
      let p = 1
      for (let r = 0; r < e.length; r++) p *= chance(e.symbol, r)
      if (e.orMore !== true && e.length < 8) p *= 1 - chance(e.symbol, e.length)
      return sum + p * e.pay
    }, 0)
    expect(exactRtp(LULU).rtpPerCoin).toBeCloseTo(back, 12)
  })

  it('agrees with a simulation', () => {
    const exact = exactRtp(LULU)
    const sim = simulateMachine(LULU, { spins: 400_000, coins: 1, seed: 12, progressiveMode: 'static' })
    expect(Math.abs(sim.rtp - exact.rtpPerCoin)).toBeLessThan(3.5 * Math.sqrt(exact.variancePerCoin / 400_000))
    expect(sim.hitFrequency).toBeCloseTo(exact.hitFrequency, 2)
  })

  it('skipping lines that are already decided changes nothing', () => {
    // the same shortcut on a machine small enough to count every line of
    const { strips, paytable } = SERIES_E_3LINE
    const kinds = strips.map(s => [...new Set(s)].map(x => [x, s.filter(y => y === x).length] as const))
    let ev = 0
    const walk = (l: string[], w: number): void => {
      if (l.length === strips.length) {
        const e = ballyAwardForLine(l, paytable)
        if (e !== null) ev += w * (e.kind === 'run' && e.progressive === 'live' ? 3000 : e.pay)
        return
      }
      for (const [s, n] of kinds[l.length]!) walk([...l, s], w * n)
    }
    walk([], 1)
    expect(exactRtp(SERIES_E_3LINE).rtpPerCoin).toBeCloseTo(ev / 22 ** 5, 12)
  })

  it('"or more" pays longer runs, and exact runs stay exact', () => {
    const pays = (s: string) => ballyAwardForLine(line(s), LULU.paytable)?.id ?? null
    expect(pays('OR OR OR OR OR OR OR OR')).toBe('orx5')
    expect(pays('OR OR OR OR BL OR OR OR')).toBe('orx4')
    expect(pays('LU LU LU LU LU LU LU LU')).toBe('lu8')
    expect(pays('LU LU LU LU LU LU LU OR')).toBe('lu7')
    expect(pays('BL LU LU LU LU LU LU LU')).toBeNull()
  })

  it('lights and names every symbol of a longer run', () => {
    const [win] = summariseWins(LULU, outcome(line('OR OR OR OR OR OR OR PL'), 'orx5'))
    expect(win).toMatchObject({ count: 7, pluralName: 'Oranges' })
    expect(win!.cells).toHaveLength(7)
    expect(entryLabel(LULU, 'orx5')).toBe('5 or more× Orange')
    expect(entryLabel(SERIES_E_3LINE, 'bars')).toBe('5× Bar')
  })

  it('only mentions Lulus on the line when there are two', () => {
    expect(nearMisses(LULU, outcome(line('LU OR PL BL OR PL BE CH'), 'none'))).toHaveLength(0)
    expect(nearMisses(LULU, outcome(line('LU OR PL BL LU PL BE CH'), 'none'))[0]!.message).toContain('1/20')
  })
})
