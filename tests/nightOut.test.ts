// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { FLOOR } from '../app/machines'
import { mulberry32 } from '../app/engine'
import { DAY_KEY, STORAGE_KEY, useSlotsStore } from '../app/stores/slots'
import { TROPHY_KEY, useTrophyStore } from '../app/stores/trophies'
import { finishCard, goHome, walkIn } from '../app/composables/useNight'
import { isFreePlay } from '../app/utils/freePlay'
import { setLiveRand } from '../app/utils/liveRand'
import { GOAL_ODDS, GOALS } from '../app/utils/nightGoal'
import { nightsInHundred } from '../app/utils/nightGoalSim'
import { barOfNight, CHEAPEST_CENTS, NIGHT_MINUTES, nightClock, PURSE_CENTS, readNight, readPostcard, runNights } from '../app/utils/nightOut'

const spinOn = (id: string, times = 1, bet?: number) => {
  const store = useSlotsStore()
  store.enterMachine(id)
  if (bet !== undefined) store.setBet(bet)
  for (let i = 0; i < times; i++) {
    store.spinOnce()
    store.revealDone()
  }
  return store
}

describe('a night out', () => {
  const go = vi.fn()
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    setLiveRand(mulberry32(11))
    go.mockReset()
    vi.stubGlobal('navigateTo', go)
  })

  it('puts the usual session away and brings it back untouched, even after a reload', async () => {
    const store = useSlotsStore()
    store.startSession(500_000)
    spinOn('sevens-ablaze', 12)
    const before = JSON.parse(JSON.stringify(store.saveData()))
    await walkIn()
    expect([store.bankrollCents, store.history.length, store.stats.spins, store.phase]).toEqual([PURSE_CENTS, 0, 0, 'playing'])
    spinOn('series-e-3line', 5)
    setActivePinia(createPinia()) // the page was reloaded mid-night
    const again = useSlotsStore()
    expect(again.resume()).toBe(true)
    expect(again.night!.spins).toBe(5)
    await goHome()
    expect(again.night).toBeNull()
    const after = JSON.parse(JSON.stringify(again.saveData()))
    expect(after).toEqual(before)
    expect(localStorage.getItem(DAY_KEY)).toBeNull()
  })

  it('a first visit goes home to an empty floor, not to a session it never started', async () => {
    await walkIn()
    spinOn('thunderhoof')
    await goHome()
    expect(useSlotsStore().phase).toBe('floor')
    expect(useSlotsStore().hasResumableSession()).toBe(false)
  })

  it('moves the clock a minute a spin, and five to walk to another machine', async () => {
    await walkIn()
    const store = spinOn('series-e-3line', 3, 1)
    const n = store.night!
    expect([n.minutes, n.spins]).toEqual([3, 3])
    spinOn('series-e-multiplier', 2, 1)
    expect(n.minutes).toBe(10)
    expect(n.stops.map(s => [s.id, s.coins, s.spins])).toEqual([['series-e-3line', 1, 3], ['series-e-multiplier', 1, 2]])
    expect(n.stops.reduce((a, s) => a + s.paidCents - s.betCents, PURSE_CENTS)).toBe(store.bankrollCents)
    expect([nightClock(0), nightClock(65), nightClock(500)]).toEqual(['8:00 pm', '9:05 pm', 'Midnight'])
  })

  it('takes no more bets after midnight, or when the money is gone', async () => {
    await walkIn()
    const store = spinOn('series-e-3line', 1, 1)
    store.night!.minutes = NIGHT_MINUTES
    const spins = store.night!.spins
    spinOn('series-e-3line')
    expect(store.night!.spins).toBe(spins)
    expect(store.liveAnnouncement).toContain('midnight')
    store.night!.minutes = 10
    store.bankrollCents = CHEAPEST_CENTS - 1
    expect(store.nightOver).toBe(true)
  })

  it('lets a bonus that is already paid for play to the end after midnight', async () => {
    await walkIn()
    useSlotsStore().bankrollCents = 100_000_000
    const store = spinOn('thunder-vault')
    for (let i = 0; i < 20_000 && store.currentState!.videoFeature === null; i++) {
      store.spinOnce()
      store.revealDone()
      store.night!.minutes = 0
    }
    expect(store.currentState!.videoFeature).not.toBeNull()
    store.night!.minutes = NIGHT_MINUTES
    expect([store.nightOver, store.nightClosed]).toEqual([true, false])
    const paidFor = store.night!.spins
    for (let i = 0; i < 500 && !store.nightClosed; i++) {
      store.spinOnce()
      store.revealDone()
    }
    expect(store.nightClosed).toBe(true)
    expect(store.night!.spins).toBe(paidFor)
  })

  it('writes a postcard, keeps it with the passport, and earns Night Owl', async () => {
    await walkIn()
    const store = spinOn('series-e-3line', 30)
    const cash = store.bankrollCents
    await goHome()
    const t = useTrophyStore()
    expect(t.postcards).toHaveLength(1)
    const card = t.postcards[0]!
    expect(card.netCents).toBe(cash - PURSE_CENTS)
    expect(go).toHaveBeenLastCalledWith({ path: '/night', query: { card: card.id } })
    expect(t.earned).toContain('night-owl')
    await finishCard(card)
    expect(t.postcards[0]!.crowd!.bars.reduce((a, b) => a + b)).toBe(1000)
    expect(t.postcards[0]!.averageCents).toBeGreaterThan(0)
    setActivePinia(createPinia())
    expect(useTrophyStore().postcards).toEqual(t.postcards)
  })

  it('leaving without a spin earns nothing and writes nothing', async () => {
    await walkIn()
    await goHome()
    expect([useTrophyStore().postcards, useTrophyStore().earned]).toEqual([[], []])
    expect(go).toHaveBeenLastCalledWith('/')
  })

  it('other people never lose more than they brought, and average close to the odds', () => {
    const stops = [{ id: 'series-e-3line', coins: 1, spins: 40, betCents: 4000, paidCents: 0 }]
    const c = runNights(stops, 0, 4000)
    expect(c.bars.reduce((a, b) => a + b)).toBe(4000)
    expect(c.from * c.stepCents).toBeGreaterThanOrEqual(-PURSE_CENTS - c.stepCents)
    expect(c.medianCents).toBeLessThan(0)
    expect(barOfNight(c, -1e9)).toBe(0)
    expect(barOfNight(c, 1e9)).toBe(c.bars.length - 1)
    const ruin = runNights([{ id: 'big-lulu', coins: 1, spins: 200, betCents: 0, paidCents: 0 }], 0)
    expect(ruin.medianCents).toBe(-PURSE_CENTS) // broke is as low as it goes
    expect(ruin.from * ruin.stepCents).toBeGreaterThan(-PURSE_CENTS - ruin.stepCents)
  })

  it('plays a whole night on every machine for a thousand people', () => {
    const each = FLOOR.filter(d => d.family !== 'cascade')
    const c = runNights(each.map(d => ({ id: d.id, coins: d.maxCoins, spins: 12, betCents: 0, paidCents: 0 })), 0)
    expect(c.bars.reduce((a, b) => a + b)).toBe(1000)
  })

  it('a saved card from before a machine changed its bets still finishes', () => {
    expect(runNights([{ id: 'thunderhoof', coins: 4, spins: 5, betCents: 0, paidCents: 0 }], 0, 20).bars.reduce((a, b) => a + b)).toBe(20)
  })

  it('drops anything odd it reads back from storage', () => {
    for (const bad of [null, 3, 'x', [], {}, { minutes: -1, spins: 0 }]) expect(readNight(bad)).toBeNull()
    expect(readNight({ minutes: 4, spins: 1, stops: [{ id: '__proto__' }, { id: 'big-lulu', coins: 1, spins: 1, betCents: 1000, paidCents: 0 }], best: { id: 'nope' } })!.stops).toHaveLength(1)
    expect(readPostcard({ id: 5, spins: 2, betCents: 1, netCents: 1, crowd: { bars: 'no' } })!.crowd).toBeNull()
    localStorage.setItem(TROPHY_KEY, JSON.stringify({ postcards: ['junk', { id: 1 }] }))
    setActivePinia(createPinia())
    expect(useTrophyStore().postcards).toEqual([])
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, phase: 'playing', bankrollCents: 10, night: 'junk' }))
    expect(useSlotsStore().resume()).toBe(true)
    expect(useSlotsStore().night).toBeNull()
  })

  it('carries the goal from the door to the postcard, and drops one it does not know', async () => {
    await walkIn(25_000)
    const store = spinOn('series-e-3line', 3, 1)
    setActivePinia(createPinia())
    const again = useSlotsStore()
    again.resume()
    expect(again.night!.goalCents).toBe(25_000)
    again.bankrollCents = 25_000
    expect(again.goalMade).toBe(true)
    again.spinning = true // the reels must show it first
    expect(again.goalMade).toBe(false)
    again.spinning = false
    await goHome()
    const card = useTrophyStore().postcards[0]!
    expect([card.goalCents, card.netCents]).toEqual([25_000, 5000])
    await finishCard(card)
    const crowd = useTrophyStore().postcards[0]!.crowd!
    expect(crowd.reached).toBeGreaterThanOrEqual(0)
    expect(crowd.reached).toBeLessThanOrEqual(1000)
    expect(readPostcard(JSON.parse(JSON.stringify(useTrophyStore().postcards[0])))!.crowd!.reached).toBe(crowd.reached)
    expect(readPostcard({ ...card, crowd: { ...crowd, made: 12 } })!.crowd!.made).toBe(12) // cards kept from v0.33
    expect(readNight({ ...store.night, goalCents: 1 })!.goalCents).toBeNull()
  })
})

describe('the odds on the invitation', () => {
  it('cover every machine you can bet on, and a bigger goal is never easier', () => {
    expect(Object.keys(GOAL_ODDS).sort()).toEqual(FLOOR.filter(d => !isFreePlay(d)).map(d => d.id).sort())
    for (const odds of Object.values(GOAL_ODDS)) {
      expect(odds).toHaveLength(GOALS.length)
      odds.forEach(([made, broke], i) => {
        expect(made + broke).toBeLessThanOrEqual(100)
        expect(made).toBeLessThanOrEqual(odds[i - 1]?.[0] ?? 100)
      })
    }
  })

  it.each(FLOOR.filter(d => !isFreePlay(d)).map(d => d.id))('%s still plays the way they say', (id) => {
    const people = 400
    nightsInHundred(FLOOR.find(d => d.id === id)!, GOALS, people, 5).forEach((got, g) => got.forEach((n, i) => {
      const said = GOAL_ODDS[id]![g]![i]!
      const sigma = Math.sqrt(Math.max(1, said) * (100 - said) / people)
      expect(Math.abs(n - said), `goal ${GOALS[g]}: ${n} against ${said}`).toBeLessThanOrEqual(1 + 4 * sigma)
    }))
  })
})
