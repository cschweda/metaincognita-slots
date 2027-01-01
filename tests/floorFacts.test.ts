import { describe, expect, it } from 'vitest'
import { exactRtp } from '../app/engine'
import { createSimLabRun } from '../app/engine/sessions'
import { FLOOR } from '../app/machines'
import { FLOOR_FACTS } from '../app/utils/floorFacts'

// If this fails after you change a machine, run pnpm floor-facts.
describe('the stored figures', () => {
  it.each(FLOOR.map(d => [d.id, d] as const))('%s matches its exact math', (id, def) => {
    const r = exactRtp(def, { coins: def.maxCoins })
    const real = { rtp: r.rtpPerCoin, variance: r.variancePerCoin, hits: r.hitFrequency }
    const kept = FLOOR_FACTS[id]!
    for (const k of ['rtp', 'variance', 'hits'] as const) {
      expect(Math.abs(kept[k] / real[k] - 1), `${id} ${k} should be ${real[k]}`).toBeLessThan(1e-9)
    }
  })

  it('saves the count room from working the slice out again', () => {
    const def = FLOOR[0]!
    const opts = { machineId: def.id, startCredits: 100, bet: def.maxCoins, spinCap: 5, sessions: 2, seed: 1, progressiveMode: 'static' } as const
    const given = createSimLabRun(def, { ...opts, houseEdge: 0.123 })
    given.runBatch(2)
    expect(given.result().houseEdge).toBe(0.123)
    const worked = createSimLabRun(def, opts)
    worked.runBatch(2)
    expect(worked.result().houseEdge).toBeCloseTo(1 - FLOOR_FACTS[def.id]!.rtp, 9)
  })

  it('holds no machine that left the floor', () => {
    expect(Object.keys(FLOOR_FACTS)).toEqual(FLOOR.map(d => d.id))
  })
})
