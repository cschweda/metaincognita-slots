import { describe, expect, it } from 'vitest'
import { exactRtp, initMachineState, mulberry32, spin } from '../../app/engine'
import { FLOOR_ART } from '../../app/components/floor/floorArt'
import { FLOOR } from '../../app/machines'
import { eraOf } from '../../app/utils/era'
import { averageKeep, paidSpins, ticketFrom, ticketLesson, ticketLuck } from '../../app/utils/visitTicket'

const row = (coinsInCents: number, payoutCents: number, coins = 3) => ({ coins, coinsInCents, payoutCents })
const def = (id: string) => FLOOR.find(d => d.id === id)!

describe('the cash-out ticket', () => {
  it('counts what free games win toward the spin that set them off', () => {
    expect(paidSpins([row(0, 5), row(25, 10), row(0, 40), row(0, 0), row(25, 0)])).toEqual([{ bet: 25, paid: 50 }, { bet: 25, paid: 0 }])
  })

  it('sorts spins by whether they covered the bet', () => {
    const t = ticketFrom(def('thunderhoof'), [row(40, 40), row(40, 39), row(40, 0), row(40, 100)])
    expect([t.spins, t.covered, t.short, t.nothing, t.betCents, t.paidCents]).toEqual([4, 2, 1, 1, 160, 179])
  })

  it.each(FLOOR.filter(d => d.family !== 'pachislo' && d.family !== 'cascade').map(d => d.id))('adds up to the real money on %s', (id) => {
    const d = def(id)
    const state = initMachineState(d)
    const rand = mulberry32(7)
    let net = 0
    const rows = Array.from({ length: 400 }, () => {
      const o = spin(d, state, d.maxCoins, rand)
      net += o.totalPayout - o.coinsIn
      return row(Math.round(o.coinsIn * d.denominationCents), Math.round(o.totalPayout * d.denominationCents), o.coins)
    })
    const t = ticketFrom(d, rows)
    expect(t.paidCents - t.betCents).toBe(Math.round(net * d.denominationCents))
    expect(t.covered + t.short + t.nothing).toBe(t.spins)
    expect(t.spins).toBe(rows.filter(r => r.coinsInCents > 0).length)
  })

  it('works out the average keep for each bet size on its own', async () => {
    const d = def('diamond-doubler')
    const edge = (coins: number) => 1 - exactRtp(d, { coins }).rtpPerCoin
    expect(await averageKeep(d, [row(100, 0, 1), row(300, 0, 3), row(300, 0, 3), row(0, 9, 3)]))
      .toBe(Math.round(100 * edge(1) + 600 * edge(3)))
  })

  it('says how the visit went, in words', () => {
    const t = (over: object) => ({ ...ticketFrom(def('thunderhoof'), []), spins: 60, betCents: 2400, keepCents: 203, ...over })
    expect(ticketLesson(t({ covered: 10, short: 21, nothing: 29 }))).toBe('It celebrated 31 times. In 21 of those, it paid less than the spin cost.')
    expect(ticketLesson(t({ covered: 0, short: 1, nothing: 59 }))).toContain('celebrated once, and never once')
    expect(ticketLesson(t({ nothing: 60 }))).toContain('Not one spin paid')
    expect(ticketLesson(t({ era: 'vintage', covered: 5 }))).toContain('It rang the bell 5 times in 60 spins')
    expect(ticketLuck(t({ paidCents: 988 }))).toContain('unlucky')
    expect(ticketLuck(t({ paidCents: 2200 }))).toContain('average')
    expect(ticketLuck(t({ paidCents: 2400, keepCents: 900 }))).toBe('You had a lucky visit.')
    expect(ticketLuck(t({ paidCents: 5000 }))).toContain('came out ahead')
    expect(ticketLuck(t({ keepCents: null }))).toBe('')
  })

  it('agrees with the floor about which machines are old', () => {
    for (const d of FLOOR) expect(eraOf(d.id), d.id).toBe(FLOOR_ART[d.id]!.era)
  })
})
