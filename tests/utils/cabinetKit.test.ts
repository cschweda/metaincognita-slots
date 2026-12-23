import { describe, expect, it } from 'vitest'
import { ALL_MACHINES } from '../../app/machines'
import { cabinetMessage } from '../../app/utils/cabinetMessage'
import { howItPays } from '../../app/utils/howItPays'
import { MAX_PARTICLES, Particles } from '../../app/utils/particles'

describe('cabinetMessage', () => {
  it.each([
    [25, 2, 'Paid 2 on a 25 bet. You\'re down 23.'],
    [25, 40, 'Paid 40 on a 25 bet. You\'re up 15.'],
    [25, 25, 'Paid 25 on a 25 bet. You broke even.'],
    [25, 0, 'No win. You\'re down 25.'],
    [0, 12, 'Free game paid 12.'],
    [0, 0, 'Nothing that time. It was a free game.']
  ])('bet %i, paid %i', (coinsIn, totalPayout, text) => {
    expect(cabinetMessage({ coinsIn, totalPayout })).toBe(text)
  })
})

describe('howItPays', () => {
  it('ways paths start at reel 1, cover at least 3 reels and stay on the grid', () => {
    const how = howItPays(ALL_MACHINES.find(m => m.id === 'dragons-hoard')!)!
    expect(how.sentence).toContain('243')
    for (const path of how.paths) {
      expect(path.length).toBeGreaterThanOrEqual(3)
      expect(path.length).toBeLessThanOrEqual(5)
      expect(path.every(row => row >= 0 && row <= 2)).toBe(true)
    }
  })
})

describe('Particles', () => {
  it('never exceeds the cap, and everything expires', () => {
    const p = new Particles()
    p.coins(0, 0, 100, MAX_PARTICLES * 3)
    p.ember(0, 0)
    p.fire(0, 0, -1)
    expect(p.count).toBe(MAX_PARTICLES)
    for (let i = 0; i < 400; i++) p.step(1, 800)
    expect(p.count).toBe(0)
  })
})
