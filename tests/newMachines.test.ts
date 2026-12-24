import { describe, expect, it } from 'vitest'
import { initMachineState, mulberry32, spin, type VideoMachineDef } from '../app/engine'
import { buildBonusMoments, finalStreets, LOTS } from '../app/engine/buildBonus'
import { nearMisses } from '../app/engine/nearMiss'
import { validateMachineDef } from '../app/engine/validate'
import { videoExactRtp } from '../app/engine/videoRtp'
import { FLOOR } from '../app/machines'
import { SUGAR_TOWN as S } from '../app/machines/sugar-town'
import { YETI_PEAK as Y } from '../app/machines/yeti-peak'
import { bonusHint, buildMessage, giantMessage, streetText } from '../app/utils/buildBonus'
import { howItPays } from '../app/utils/howItPays'

const build = S.buildBonus!
/** Every spin with two hammers starts the bonus. */
const EAGER: VideoMachineDef = { ...S, buildBonus: { ...build, triggerCount: 2 } }

describe('Sugar Town', () => {
  const exact = videoExactRtp(S, {})

  it('is valid, and its exact figures are frozen', () => {
    expect(() => validateMachineDef(S)).not.toThrow()
    expect(exact.rtpPerCoin).toBeCloseTo(0.9109378, 6)
    expect(exact.hitFrequency).toBeCloseTo(0.5480937, 6)
    const bonus = exact.breakdown.find(b => b.entryId === 'build-bonus')!
    expect(1 / bonus.probability).toBeCloseTo(123.2, 1)
    expect(bonus.contribution).toBeCloseTo(0.3760, 4)
    expect(exact.breakdown.reduce((s, b) => s + b.contribution, 0)).toBeCloseTo(exact.rtpPerCoin, 9)
  })

  it('the odds of every final street add up', () => {
    for (const start of [6, 9, 15]) {
      const streets = finalStreets(build, start)
      expect(streets.reduce((s, x) => s + x.probability, 0)).toBeCloseTo(1, 10)
      expect(streets.every(x => x.huts + x.houses + x.castles >= start)).toBe(true)
    }
  })

  it('agrees with a separate play-through of the bonus', () => {
    // written from the rules, not from the engine
    const rand = mulberry32(21)
    const want = buildBonusMoments(build, 6)
    const n = 30_000
    let sum = 0
    for (let i = 0; i < n; i++) {
      const lots = Array.from({ length: LOTS }, (_, k) => k < 6 ? 1 : 0)
      for (let left = build.tries; left > 0 && lots.some(l => l < 3);) {
        let hit = false
        for (let k = 0; k < LOTS; k++) {
          if (lots[k]! < 3 && rand() < build.landNumer / build.landDenom) {
            lots[k]!++
            hit = true
          }
        }
        left = hit ? build.tries : left - 1
      }
      for (const l of lots) {
        if (l === 0) continue
        const bag = build.buildings[l - 1]!.prizes.flatMap(p => Array<number>(p.weight).fill(p.credits))
        sum += bag[Math.floor(rand() * bag.length)]!
      }
    }
    const se = Math.sqrt((want.meanSq - want.mean ** 2) / n)
    expect(Math.abs(sum / n - want.mean) / se).toBeLessThan(4)
  })

  it('every lot has the same chance, whatever stands on it', () => {
    const rand = mulberry32(8)
    const tried = [0, 0, 0]
    const hit = [0, 0, 0]
    for (let i = 0; i < 12_000; i++) {
      const state = initMachineState(S)
      const lots = Array.from({ length: LOTS }, (_, k) => (k % 3) as 0 | 1 | 2)
      state.videoFeature = { kind: 'build', lots: [...lots], tries: 3, coins: 25 }
      const out = spin(S, state, 25, rand)
      const e = out.featureEvents.find(x => x.type === 'hammers-landed')
      const cells = e?.type === 'hammers-landed' ? e.cells : []
      lots.forEach((l, k) => {
        tried[l]!++
        if (cells.includes(k)) hit[l]!++
      })
    }
    for (const l of [0, 1, 2]) expect(hit[l]! / tried[l]!, `level ${l}`).toBeCloseTo(1 / build.landDenom, 2)
  })

  it('plays whole bonuses honestly: prizes match their buildings and add up to the pay', () => {
    const rand = mulberry32(4)
    const state = initMachineState(EAGER)
    let bonuses = 0
    for (let i = 0; i < 600; i++) {
      const start = spin(EAGER, state, 25, rand)
      const e = start.featureEvents.find(x => x.type === 'build-started')
      if (e?.type !== 'build-started') continue
      bonuses++
      expect(e.cells).toHaveLength(start.grid.flat().filter(s => s === 'BU').length)
      expect(buildMessage(start, EAGER)).toContain('free tries')
      let out = start
      while (state.videoFeature !== null) {
        out = spin(EAGER, state, 25, rand)
        expect(out.coinsIn).toBe(0)
        expect(buildMessage(out, EAGER)).toBeTruthy()
      }
      const end = out.featureEvents.find(x => x.type === 'build-opened')
      if (end?.type !== 'build-opened') throw new Error('never opened')
      end.levels.forEach((l, k) => {
        if (l === 0) expect(end.prizes[k]).toBe(0)
        else expect(build.buildings[l - 1]!.prizes.map(p => p.credits)).toContain(end.prizes[k])
      })
      expect(out.totalPayout).toBe(end.prizes.reduce((s, p) => s + p, 0))
    }
    expect(bonuses).toBeGreaterThan(100)
  })

  it('counts a street in plain words', () => {
    expect(streetText([1, 1, 2, 3, 0], S)).toBe('2 huts, 1 house and 1 castle')
    expect(howItPays(S)!.sentence).toContain(`1 in ${build.landDenom} chance`)
  })

  it('refuses settings that would break the bonus', () => {
    const bad = (patch: object): VideoMachineDef => ({ ...S, buildBonus: { ...build, ...patch } })
    expect(() => validateMachineDef(bad({ triggerCount: 0 }))).toThrow()
    expect(() => validateMachineDef(bad({ landNumer: 24 }))).toThrow()
    expect(() => validateMachineDef(bad({ emptySymbol: 'QQ' }))).toThrow()
  })
})

describe('Yeti Peak', () => {
  const exact = videoExactRtp(Y, {})
  const giants = Y.giant!

  it('is valid, and its exact figures are frozen', () => {
    expect(() => validateMachineDef(Y)).not.toThrow()
    expect(exact.rtpPerCoin).toBeCloseTo(0.9110751, 6)
    expect(exact.hitFrequency).toBeCloseTo(0.5199381, 6)
    const free = exact.breakdown.find(b => b.entryId === 'free-spins')!
    expect(1 / free.probability).toBeCloseTo(147.1, 1)
    expect(free.contribution).toBeCloseTo(0.3146, 4)
    expect(exact.breakdown.reduce((s, b) => s + b.contribution, 0)).toBeCloseTo(exact.rtpPerCoin, 9)
  })

  it('shows one giant on all nine middle boxes, as often as it says', () => {
    const rand = mulberry32(12)
    const state = initMachineState(Y)
    let base = 0
    let joined = 0
    let free = 0
    for (let i = 0; i < 40_000; i++) {
      const out = spin(Y, state, 25, rand)
      const e = out.featureEvents.find(x => x.type === 'giant-landed')
      if (out.gameKind === 'base') base++
      else free++
      if (e?.type !== 'giant-landed') {
        expect(out.gameKind).toBe('base')
        continue
      }
      if (out.gameKind === 'base') joined++
      expect(new Set(out.grid.slice(1, 4).flat())).toEqual(new Set([e.symbol]))
      expect(e.symbol).not.toBe('SG')
      expect(out.featureEvents.some(x => x.type === 'free-spins-triggered')).toBe(false)
    }
    expect(free).toBeGreaterThan(500)
    const p = giants.numer / giants.denom
    expect(Math.abs(joined / base - p)).toBeLessThan(4 * Math.sqrt(p * (1 - p) / base))
  })

  it('a giant pays only when reel 1 agrees, and says so when it does not', () => {
    const rand = mulberry32(33)
    const state = initMachineState(Y)
    let missed = 0
    for (let i = 0; i < 12_000; i++) {
      const out = spin(Y, state, 25, rand)
      const e = out.featureEvents.find(x => x.type === 'giant-landed')
      if (e?.type !== 'giant-landed') continue
      const matches = e.symbol === 'WD' || out.grid[0]!.includes(e.symbol)
      expect(out.totalPayout > 0).toBe(matches)
      expect(giantMessage(out, Y)!.includes('reel 1 has no match')).toBe(!matches)
      expect(nearMisses(Y, out).some(c => c.kind === 'giant-missed')).toBe(!matches)
      if (!matches) missed++
    }
    expect(missed).toBeGreaterThan(50)
  })

  it('refuses settings its exact math cannot cover', () => {
    expect(() => validateMachineDef({ ...Y, freeSpins: { ...Y.freeSpins!, retrigger: true } })).toThrow()
    expect(() => validateMachineDef({ ...Y, giant: { ...giants, symbols: [{ symbol: 'SG', weight: 1 }] } })).toThrow()
    expect(() => validateMachineDef({ ...Y, giant: { ...giants, numer: 25 } })).toThrow()
  })
})

describe('bonusHint', () => {
  it('names the real trigger, and stays quiet on machines without one', () => {
    const video = FLOOR.filter((m): m is VideoMachineDef => m.family === 'video')
    const hints = Object.fromEntries(video.map(m => [m.id, bonusHint(m)]).filter(([, h]) => h !== null))
    expect(hints).toEqual({
      'sugar-town': '6 hammers in one spin start the building',
      'high-roller-row': '3 dice in one spin start the board'
    })
  })
})
