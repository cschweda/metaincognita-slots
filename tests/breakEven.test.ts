import { describe, expect, it } from 'vitest'
import { exactRtp } from '../app/engine'
import { breakEvenMeter, liveMeterStats } from '../app/engine/breakEven'
import { FLOOR } from '../app/machines'

const byId = (id: string) => FLOOR.find(m => m.id === id)!

describe('breakEvenMeter', () => {
  it('sevens-ablaze: RTP at the returned meter is exactly 100%, and the cap is above it', () => {
    const def = byId('sevens-ablaze')
    const be = breakEvenMeter(def)!
    expect(be.meterCredits).toBeGreaterThan(3500)
    expect(be.meterCredits).toBeLessThan(3550)
    expect(exactRtp(def, { progressiveValues: { meter: be.meterCredits } }).rtpPerCoin).toBeCloseTo(1, 10)
    expect(be.reachable).toBe(true)
    expect(be.rtpAtMax).toBeCloseTo(exactRtp(def, { progressiveValues: { meter: be.maxCredits } }).rtpPerCoin, 10)
  })

  it('series-e-multiplier: the single Bally meter is answered too, self-consistently', () => {
    const def = byId('series-e-multiplier')
    const be = breakEvenMeter(def)!
    expect(exactRtp(def, { progressiveValues: { meter: be.meterCredits } }).rtpPerCoin).toBeCloseTo(1, 10)
    expect(be.reachable).toBe(be.meterCredits <= be.maxCredits)
  })

  it('answers only for single-meter max-coin progressives', () => {
    for (const id of ['diamond-doubler', 'wonder-wheel', 'series-e-3line', 'canal-royale', 'stock-rush', 'temple-of-gold']) {
      expect(breakEvenMeter(byId(id)), id).toBeNull()
    }
  })
})

describe('liveMeterStats', () => {
  it('every progressive keeps a house edge with its meter LIVE, not just at reset', () => {
    const singles = FLOOR.filter(m => m.progressive !== null && m.progressive.kind !== 'dual')
    expect(singles.map(m => m.id).sort()).toEqual(
      ['ruby-of-gargoyle', 'series-e-multiplier', 'sevens-ablaze', 'temple-of-gold', 'thunder-vault'])
    for (const def of singles) {
      const live = liveMeterStats(def)!
      expect(live.longRunRtp, def.id).toBeGreaterThan(exactRtp(def).rtpPerCoin)
      expect(live.longRunRtp, def.id).toBeLessThan(0.97)
    }
  })

  it('the dual Bally keeps a house edge even with both meters at their caps', () => {
    const def = byId('series-e-3line')
    if (def.family !== 'bally-em' || def.progressive?.kind !== 'dual') throw new Error('expected the dual Bally')
    const { upper, lower } = def.progressive
    expect(exactRtp(def, { progressiveValues: { liveAverage: (upper.max + lower.max) / 2 } }).rtpPerCoin).toBeLessThan(0.97)
  })

  it('matches independently derived long-run figures', () => {
    expect(liveMeterStats(byId('sevens-ablaze'))!.longRunRtp).toBeCloseTo(0.954881, 5) // reset RTP + the 1% feed
    const multiplier = liveMeterStats(byId('series-e-multiplier'))!
    expect(multiplier.longRunRtp).toBeCloseTo(0.9087, 4)
    expect(multiplier.shareAboveBreakEven).toBeLessThan(0.001)
  })
})
