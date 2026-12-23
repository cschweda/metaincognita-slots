// Findings of the 2026-12-23 adversarial math review, pinned. Each expected
// figure was derived outside the engine (a separate C evaluator over every reel
// position, or hand arithmetic), never read back from it.
import { describe, expect, it } from 'vitest'
import { exactRtp } from '../app/engine'
import { liveMeterStats } from '../app/engine/breakEven'
import { nearMisses } from '../app/engine/nearMiss'
import { pachisloTokensPerPaidGame } from '../app/engine/pachisloRtp'
import { createSimLabRun } from '../app/engine/sessions'
import { simulateMachine } from '../app/engine/simulate'
import type { SpinOutcome } from '../app/engine'
import { FLOOR } from '../app/machines'
import { SERIES_E_3LINE } from '../app/machines/series-e-3line'
import { SEVENS_ABLAZE } from '../app/machines/sevens-ablaze'
import { STOCK_RUSH } from '../app/machines/stock-rush'
import { intelFromReport } from '../app/utils/floorIntel'
import { labExpectedMath } from '../app/utils/labMath'
import { teaseRate } from '../app/utils/teaseRate'

const byId = (id: string) => FLOOR.find(m => m.id === id)!

describe('printed award odds are per SPIN at the bet played', () => {
  it('series-e-3line: three lines give three chances at the five sevens', () => {
    const top = (coins: number) =>
      intelFromReport(SERIES_E_3LINE, exactRtp(SERIES_E_3LINE, { coins })).topAwardProbability!
    expect(1 / top(1)).toBeCloseTo(5_153_632, 0)
    expect(1 / top(3)).toBeCloseTo(5_153_632 / 3, 0)
  })

  it('the award table still adds up to the RTP, and matches how often awards land', () => {
    const exact = exactRtp(SERIES_E_3LINE)
    for (const b of exact.breakdown) expect(b.probability * b.avgPayPerCoin).toBeCloseTo(b.contribution, 12)
    expect(exact.breakdown.reduce((s, b) => s + b.contribution, 0)).toBeCloseTo(exact.rtpPerCoin, 12)
    const spins = 300_000
    const sim = simulateMachine(SERIES_E_3LINE, { spins, coins: 3, seed: 77, progressiveMode: 'static' })
    const cherry = exact.breakdown.find(b => b.entryId === 'chx1')!
    // lines share a stop, so allow for clumping: a 2% band is ~5 sigma wide here
    expect(sim.byEntry.chx1! / spins / cherry.probability).toBeCloseTo(1, 1)
    expect(Math.abs(sim.byEntry.chx1! / spins / cherry.probability - 1)).toBeLessThan(0.02)
  })
})

describe('long-run RTP with the jackpot meter growing', () => {
  it.each([
    ['temple-of-gold', 0.9173], // the Grand stops growing at 100,000, so less than the full 1% comes back
    ['thunder-vault', 0.9129],
    ['ruby-of-gargoyle', 0.9108],
    ['sevens-ablaze', 0.9549],
    ['series-e-multiplier', 0.9087]
  ])('%s', (id, rtp) => {
    expect(liveMeterStats(byId(id))!.longRunRtp).toBeCloseTo(rtp, 4)
  })

  it('answers the dual-meter Bally as well: its meters spend most of their life at the caps', () => {
    const live = liveMeterStats(SERIES_E_3LINE)!
    const reset = exactRtp(SERIES_E_3LINE).rtpPerCoin
    const caps = exactRtp(SERIES_E_3LINE, { progressiveValues: { liveAverage: 12_500 } }).rtpPerCoin
    expect(live.longRunRtp).toBeGreaterThan(reset + 0.8 * (caps - reset))
    expect(live.longRunRtp).toBeLessThan(caps)
    expect(live.shareAboveBreakEven).toBe(0)
  })
})

describe('Sim Lab reconciliation', () => {
  it('start − edge × money actually bet lands on the measured mean, bust or no bust', () => {
    // 94% of these sessions go broke, so the no-bust model is off by dollars
    const def = byId('diamond-doubler')
    const run = createSimLabRun(def, {
      machineId: def.id, startCredits: 50, bet: 3, spinCap: 500, progressiveMode: 'static', sessions: 4000, seed: 5
    })
    run.runBatch(4000)
    const r = run.result()
    expect(r.avgCoinIn).toBeLessThan(500 * 3 / 2)
    expect(r.meanEndSe).toBeGreaterThan(0)
    const expected = r.startCredits - r.houseEdge * r.avgCoinIn
    expect(Math.abs(r.meanEnd - expected)).toBeLessThan(3.5 * r.meanEndSe)
  })

  it('knows which part of each bar busted, and how long each sample session lasted', () => {
    const def = byId('ruby-of-gargoyle')
    const run = createSimLabRun(def, {
      machineId: def.id, startCredits: 2000, bet: 25, spinCap: 300, progressiveMode: 'static', sessions: 300, seed: 3
    })
    run.runBatch(300)
    const r = run.result()
    const h = r.endHistogram
    expect(h.bustCounts).toHaveLength(h.counts.length)
    expect(h.bustCounts.reduce((a, b) => a + b, 0)).toBe(h.bustCount)
    h.bustCounts.forEach((b, i) => expect(b).toBeLessThanOrEqual(h.counts[i]!))
    for (const t of r.sampleTrajectories) {
      expect(t.spins).toBeGreaterThan(0)
      expect(t.spins).toBeLessThanOrEqual(300)
      if (!t.busted) expect(t.spins).toBe(300)
    }
  })

  it('Stock Rush: bonus games cost 1 token, so the average paid game is under 3', () => {
    const avg = pachisloTokensPerPaidGame(STOCK_RUSH)
    const run = createSimLabRun(STOCK_RUSH, {
      machineId: 'stock-rush', startCredits: 10_000_000, bet: 3, spinCap: 100_000, progressiveMode: 'static', sessions: 2, seed: 9
    })
    run.runBatch(2)
    const paid = run.result().avgCoinIn / 100_000
    expect(avg).toBeLessThan(2.8)
    expect(Math.abs(avg - paid)).toBeLessThan(0.03)
    const m = labExpectedMath(STOCK_RUSH, exactRtp(STOCK_RUSH), { startCredits: 200, bet: 3, spinCap: 500 })
    expect(m.capCoinInCents).toBeCloseTo(500 * avg * 25, 6)
  })
})

describe('near-miss wording claims only what the reels do', () => {
  it('teaseRate: Sevens Ablaze teases LESS than unweighted reels would', () => {
    const honest = 1 - (20 / 22) ** 3
    expect(teaseRate(SEVENS_ABLAZE).unweighted).toBeCloseTo(honest, 10)
    expect(teaseRate(SEVENS_ABLAZE).actual).toBeCloseTo(0.2064, 4)
    const wheel = byId('wonder-wheel')
    const diamond = byId('diamond-doubler')
    if (wheel.family !== 'wheel' || diamond.family !== 'stepper') throw new Error('unexpected family')
    expect(teaseRate(wheel).actual).toBeCloseTo(0.2895, 4)
    expect(teaseRate(diamond).actual).toBeCloseTo(0.2536, 4)
  })

  it('the X-ray callout states the odds and accuses nobody', () => {
    const out = {
      machineId: 'sevens-ablaze', family: 'stepper', coins: 1, gameKind: 'base', coinsIn: 1, stops: [10, 0, 0],
      grid: [['BL', 'B3', 'F7'], ['BL', 'CH', 'F7'], ['BL', 'B1', 'B3']], wins: [], totalPayout: 0,
      progressiveEvents: [], featureEvents: [], trace: { draws: [] }
    } as unknown as SpinOutcome
    const tease = nearMisses(SEVENS_ABLAZE, out).find(c => c.kind === 'weighted-tease')!
    expect(tease.message).toContain('1 of 22')
    expect(tease.message).toContain('3 of 72')
    expect(tease.message).not.toMatch(/built to show/i)
  })
})
