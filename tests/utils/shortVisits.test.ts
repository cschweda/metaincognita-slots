import { describe, expect, it } from 'vitest'
import { exactRtp } from '../../app/engine'
import { FLOOR } from '../../app/machines'
import { barOf, nearTruth, runShortVisits } from '../../app/utils/shortVisits'

const def = (id: string) => FLOOR.find(d => d.id === id)!

describe('short visits', () => {
  it.each(FLOOR.map(d => d.id))('average out near the real payback on %s, and hardly ever show it', (id) => {
    const d = def(id)
    const v = runShortVisits(d)
    const real = exactRtp(d, { coins: d.maxCoins }).rtpPerCoin
    expect(Math.abs(v.overall - real), `${v.overall} against ${real}`).toBeLessThan(0.1)
    expect(v.bars.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9)
    expect(v.low).toBeLessThan(real)
    expect(v.high).toBeGreaterThan(real)
    expect(nearTruth(v, real)).toBeLessThan(0.12)
  })

  it('gives the same figures every time, and follows the bet and the setting', () => {
    expect(runShortVisits(def('diamond-doubler'))).toEqual(runShortVisits(def('diamond-doubler')))
    const mean = (o: object, id: string) => runShortVisits(def(id), o).overall
    expect(mean({ coins: 1 }, 'wonder-wheel')).toBeLessThan(mean({ coins: 3 }, 'wonder-wheel'))
    expect(mean({ oddsLevel: 1 }, 'stock-rush')).toBeLessThan(mean({ oddsLevel: 6 }, 'stock-rush'))
  })

  it('sorts a payback into its bar', () => {
    expect([0, 0.24, 0.25, 0.9155, 1.99, 2, 80].map(barOf)).toEqual([0, 0, 1, 3, 7, 8, 8])
  })
})
