import { describe, expect, it } from 'vitest'
import { joinLabels, spinStats } from '../app/utils/spinStats'

const row = (coinsInCents: number, payoutCents: number) => ({ coinsInCents, payoutCents })

describe('spinStats', () => {
  it('counts a pay smaller than the bet as lost', () => {
    expect(spinStats([row(25, 0), row(25, 10), row(25, 25), row(25, 100), row(0, 40), row(0, 0)])).toEqual({
      spins: 6, freeSpins: 2,
      won: 2, wonCents: 115,
      lost: 2, lostCents: 40,
      even: 2, shortPays: 1,
      betCents: 100, paidCents: 175, netCents: 75
    })
  })

  it('counts a repeated pay instead of listing it again', () => {
    expect(joinLabels(['3× Bell', 'Grand', '3× Bell'])).toBe('3× Bell (2 times) · Grand')
  })
})
