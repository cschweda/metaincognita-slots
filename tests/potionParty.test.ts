import { describe, expect, it } from 'vitest'
import { initMachineState, mulberry32, spin, type VideoMachineDef } from '../app/engine'
import { potBoard, potBonusMoments, potScenarios } from '../app/engine/potBonus'
import { validateMachineDef } from '../app/engine/validate'
import { videoExactRtp } from '../app/engine/videoRtp'
import { POTION_PARTY as P } from '../app/machines/potion-party'
import { howItPays } from '../app/utils/howItPays'
import { potMessage } from '../app/utils/potBonus'

const cfg = P.potBonus!
/** Every coin boils, so each paid spin with a coin showing starts the bonus. */
const EAGER: VideoMachineDef = { ...P, potBonus: { ...cfg, boilDenom: 1 } }

describe('Potion Party', () => {
  const exact = videoExactRtp(P, {})

  it('is valid, and its exact figures are frozen', () => {
    expect(() => validateMachineDef(P)).not.toThrow()
    expect(exact.rtpPerCoin).toBeCloseTo(0.9116578, 6)
    expect(exact.hitFrequency).toBeCloseTo(0.5230886, 6)
    const bonus = exact.breakdown.find(b => b.entryId === 'pot-bonus')!
    expect(bonus.probability).toBeCloseTo(0.0093399, 6)
    expect(bonus.contribution).toBeCloseTo(0.3305169, 6)
  })

  it('agrees with a separate count of the bonus chance', () => {
    // independent of the engine: average (1 - 1/200)^coins over every reel stop
    const potSymbols = new Set(cfg.pots.map(p => p.symbol))
    let quiet = 1
    for (const s of P.strips) {
      const q = s.map((_, i) => [0, 1, 2].filter(r => potSymbols.has(s[(i + r) % s.length]!)).length)
      quiet *= q.reduce((sum, n) => sum + (1 - 1 / cfg.boilDenom) ** n, 0) / s.length
    }
    const bonus = exact.breakdown.find(b => b.entryId === 'pot-bonus')!
    expect(bonus.probability).toBeCloseTo(1 - quiet, 10)
  })

  it('agrees with play, bonus by bonus', () => {
    const rand = mulberry32(5)
    for (const effect of ['double', 'row', 'try'] as const) {
      const want = potBonusMoments(cfg, [effect])
      const n = 20_000
      let sum = 0
      for (let i = 0; i < n; i++) {
        const { rows, tries } = potBoard(cfg, [effect])
        const locked: (number | null)[] = new Array(rows * 5).fill(null)
        // five coins at a value drawn by hand from the published weights
        const total = cfg.coinValues.reduce((s, v) => s + v.weight, 0)
        const draw = () => {
          let x = rand() * total
          return cfg.coinValues.find(v => (x -= v.weight) < 0)!.credits
        }
        for (let k = 0; k < cfg.startCoins; k++) locked[k] = draw()
        for (let left = tries; left > 0 && locked.includes(null);) {
          let hit = false
          locked.forEach((c, k) => {
            if (c === null && rand() < cfg.landNumer / cfg.landDenom) {
              locked[k] = draw()
              hit = true
            }
          })
          left = hit ? tries : left - 1
        }
        sum += locked.reduce<number>((s, c) => s + (c ?? 0), 0) * (effect === 'double' ? 2 : 1)
      }
      const se = Math.sqrt((want.meanSq - want.mean ** 2) / n)
      expect(Math.abs(sum / n - want.mean) / se, effect).toBeLessThan(4)
    }
  })

  it('the pots remember nothing: a busy past does not change the next spin', () => {
    const fresh = initMachineState(P)
    const used = initMachineState(P)
    const warm = mulberry32(9)
    for (let i = 0; i < 400 || used.videoFeature !== null; i++) spin(P, used, 25, warm)
    const a = mulberry32(77)
    const b = mulberry32(77)
    for (let i = 0; i < 300; i++) expect(spin(P, used, 25, b)).toEqual(spin(P, fresh, 25, a))
  })

  it('plays whole bonuses honestly: what is locked is what is paid', () => {
    const rand = mulberry32(3)
    const state = initMachineState(EAGER)
    const seen = new Set<string>()
    for (let i = 0; i < 400; i++) {
      const start = spin(EAGER, state, 25, rand)
      const boiled = start.featureEvents.find(e => e.type === 'pots-boiled')
      if (boiled?.type !== 'pots-boiled') continue
      seen.add([...boiled.effects].sort().join())
      const f = state.videoFeature!
      if (f.kind !== 'potBonus') throw new Error('wrong bonus')
      expect(f.rows).toBe(boiled.effects.includes('row') ? 4 : 3)
      expect(f.tries).toBe(boiled.effects.includes('try') ? 4 : 3)
      expect(f.locked.filter(c => c !== null)).toHaveLength(5)
      expect(potMessage(start, EAGER)).toContain('boiled over')
      let sum = f.locked.reduce<number>((s, c) => s + (c ?? 0), 0)
      let out = start
      while (state.videoFeature !== null) {
        out = spin(EAGER, state, 25, rand)
        expect(out.coinsIn).toBe(0)
        for (const e of out.featureEvents) if (e.type === 'pot-coins-locked') sum += e.credits.reduce((s, c) => s + c, 0)
        expect(potMessage(out, EAGER)).toBeTruthy()
      }
      expect(out.totalPayout).toBe(sum * (boiled.effects.includes('double') ? 2 : 1))
    }
    expect(seen.size).toBeGreaterThan(3)
  })

  it('scenario chances add up', () => {
    const all = potScenarios(cfg, [2, 1, 3])
    expect(all.reduce((s, x) => s + x.probability, 0)).toBeCloseTo(1 - (1 - 1 / cfg.boilDenom) ** 6, 12)
  })

  it('explains itself, with the real odds', () => {
    expect(howItPays(P)!.sentence).toContain(`1 in ${cfg.boilDenom}`)
    expect(P.history!).toContain(`1 in ${cfg.boilDenom}`)
  })
})
