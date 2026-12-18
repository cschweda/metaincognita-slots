import { describe, expect, it } from 'vitest'
import { exactRtp } from '../app/engine'
import { breakEvenMeter } from '../app/engine/breakEven'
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
