import { describe, expect, it } from 'vitest'
import { initMachineState, mulberry32, spin, type VideoMachineDef } from '../app/engine'
import { boardBonusMoments, boardMove } from '../app/engine/boardBonus'
import { nearMisses } from '../app/engine/nearMiss'
import { simulateMachine } from '../app/engine/simulate'
import { validateMachineDef } from '../app/engine/validate'
import { videoExactRtp } from '../app/engine/videoRtp'
import { HIGH_ROLLER_ROW as H } from '../app/machines/high-roller-row'
import { boardMessage, diceRoll, spaceSpot, throwsTo } from '../app/utils/boardBonus'
import { howItPays } from '../app/utils/howItPays'

const cfg = H.boardBonus!
/** One die is enough, so bonuses come thick and fast. */
const EAGER: VideoMachineDef = { ...H, boardBonus: { ...cfg, rolls: { 1: 5, 2: 5, 3: 5, 4: 8 } } }

describe('High Roller Row', () => {
  const exact = videoExactRtp(H, {})

  it('is valid, and its exact figures are frozen', () => {
    expect(() => validateMachineDef(H)).not.toThrow()
    expect(exact.rtpPerCoin).toBeCloseTo(0.9105181, 6)
    expect(exact.hitFrequency).toBeCloseTo(0.6455383, 6)
    const bonus = exact.breakdown.find(b => b.entryId === 'board-bonus')!
    // dice sit on four reels, 3 of 24 stops each: exactly three, or all four
    expect(bonus.probability).toBeCloseTo(4 * (1 / 8) ** 3 * (7 / 8) + (1 / 8) ** 4, 12)
    expect(1 / bonus.probability).toBeCloseTo(141.2, 1)
    expect(bonus.contribution).toBeCloseTo(0.2967, 4)
    expect(exact.breakdown.reduce((s, b) => s + b.contribution, 0)).toBeCloseTo(exact.rtpPerCoin, 9)
  })

  it('agrees with a simulation of the whole machine', () => {
    const n = 300_000
    const sim = simulateMachine(H, { spins: n, coins: 25, seed: 77, progressiveMode: 'static' })
    expect(Math.abs(sim.rtp - exact.rtpPerCoin)).toBeLessThan(3.5 * Math.sqrt(exact.variancePerCoin / n))
    expect(sim.hitFrequency).toBeCloseTo(exact.hitFrequency, 2)
  })

  it.each([5, 8])('agrees with a separate play-through of %i rolls', (rolls) => {
    // written from the rules, not from the engine
    const rand = mulberry32(31 + rolls)
    const want = boardBonusMoments(cfg, rolls)
    const n = 60_000
    let sum = 0
    for (let i = 0; i < n; i++) {
      let place = 0
      for (let left = rolls; left > 0;) {
        const a = Math.ceil((1 - rand()) * 6)
        const b = Math.ceil((1 - rand()) * 6)
        if (a !== b) left--
        for (let step = 0; step < a + b; step++) {
          place = place === 19 ? 0 : place + 1
          if (place === 0) sum += 100
        }
        sum += cfg.spaces[place]!.credits
      }
    }
    const se = Math.sqrt((want.meanSq - want.mean ** 2) / n)
    expect(Math.abs(sum / n - want.mean) / se).toBeLessThan(4)
  })

  it('pays the start for passing and for landing, once', () => {
    expect(boardMove(cfg, 19, [1, 2])).toEqual({ to: 2, passed: true, credits: 140 })
    expect(boardMove(cfg, 15, [2, 3])).toEqual({ to: 0, passed: true, credits: 100 })
    expect(boardMove(cfg, 0, [6, 6])).toEqual({ to: 12, passed: false, credits: 75 })
  })

  it('plays whole trips honestly: every step and total adds up', () => {
    const rand = mulberry32(5)
    const state = initMachineState(EAGER)
    let trips = 0
    const faces = new Array<number>(7).fill(0)
    for (let i = 0; i < 1500; i++) {
      const start = spin(EAGER, state, 25, rand)
      const e = start.featureEvents.find(x => x.type === 'board-started')
      if (e?.type !== 'board-started') continue
      trips++
      expect(start.grid.flat().filter(s => s === 'DI')).toHaveLength(e.dice)
      expect(boardMessage(start, EAGER)).toContain('Doubles roll again')
      let left = e.rolls
      let place = 0
      let won = 0
      let out = start
      while (state.videoFeature !== null) {
        out = spin(EAGER, state, 25, rand)
        const r = diceRoll(out)!
        faces[r.dice[0]]!++
        faces[r.dice[1]]!++
        if (r.dice[0] !== r.dice[1]) left--
        won += out.totalPayout
        expect([out.coinsIn, r.from, r.rolls, r.won, r.doubles]).toEqual([0, place, left, won, r.dice[0] === r.dice[1]])
        expect(r.to).toBe((place + r.dice[0] + r.dice[1]) % 20)
        expect(boardMessage(out, EAGER)).toContain(cfg.spaces[r.to]!.name)
        place = r.to
      }
      expect(left).toBe(0)
      expect(out.featureEvents).toContainEqual({ type: 'board-ended', totalCredits: won })
    }
    expect(trips).toBeGreaterThan(400)
    const thrown = faces.reduce((a, b) => a + b, 0)
    for (let f = 1; f <= 6; f++) expect(Math.abs(faces[f]! / thrown - 1 / 6)).toBeLessThan(4 * Math.sqrt(5 / 36 / thrown))
  })

  it('counts the throws to a space', () => {
    for (let from = 0; from < 20; from++) {
      const all = cfg.spaces.map((_, i) => throwsTo(cfg, from, i))
      expect(all.reduce((a, b) => a + b, 0)).toBe(36)
    }
    expect(throwsTo(cfg, 12, 19)).toBe(6)
    expect(throwsTo(cfg, 18, 19)).toBe(0)
  })

  it('the board is one closed loop round the edge', () => {
    const spots = cfg.spaces.map((_, i) => spaceSpot(i))
    expect(new Set(spots.map(s => `${s.col}:${s.row}`)).size).toBe(20)
    spots.forEach((s, i) => {
      const next = spots[(i + 1) % 20]!
      expect(Math.abs(s.col - next.col) + Math.abs(s.row - next.row)).toBe(1)
      expect(s.col === 1 || s.col === 7 || s.row === 1 || s.row === 5).toBe(true)
    })
  })

  it('explains itself, and never calls two dice "close"', () => {
    expect(howItPays(H)!.sentence).toContain('3 dice anywhere: they buy 5 rolls')
    const two = [['QQ', 'QQ', 'QQ'], ['DI', 'QQ', 'QQ'], ['QQ', 'DI', 'QQ'], ['AA', 'AA', 'AA'], ['AA', 'AA', 'AA']]
    const calls = nearMisses(H, { gameKind: 'base', grid: two, wins: [], featureEvents: [], progressiveEvents: [] } as never)
    expect(calls.find(c => c.kind === 'one-die-short')!.message).toContain('same odds')
  })

  it('refuses settings that would break the bonus', () => {
    const bad = (patch: object): VideoMachineDef => ({ ...H, boardBonus: { ...cfg, ...patch } })
    expect(() => validateMachineDef(bad({ rolls: {} }))).toThrow()
    expect(() => validateMachineDef(bad({ rolls: { 3: 0 } }))).toThrow()
    expect(() => validateMachineDef(bad({ spaces: cfg.spaces.slice(0, 12) }))).toThrow()
    expect(() => validateMachineDef(bad({ passCredits: 0.5 }))).toThrow()
    expect(() => validateMachineDef(bad({ emptySymbol: 'QQ' }))).toThrow()
  })
})
