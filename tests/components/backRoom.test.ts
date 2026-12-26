// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { BALLY_DEFS } from '../../app/components/cabinet/bally/art'
import BallyCabinet from '../../app/components/cabinet/bally/BallyCabinet.vue'
import { GIANT, multiplier, neon, ROOM_DEFS, threeLine } from '../../app/components/cabinet/bally/roomArt'
import NightBar from '../../app/components/night/NightBar.vue'
import NightInvite from '../../app/components/night/NightInvite.vue'
import NightPostcard from '../../app/components/night/NightPostcard.vue'
import { mulberry32 } from '../../app/engine'
import { FLOOR } from '../../app/machines'
import BackRoom from '../../app/pages/back-room.vue'
import IndexPage from '../../app/pages/index.vue'
import { useSlotsStore } from '../../app/stores/slots'
import { useTrophyStore } from '../../app/stores/trophies'
import { eraOf } from '../../app/utils/era'
import { featuredId } from '../../app/utils/featured'
import { takePull } from '../../app/utils/firstPull'
import { setLiveRand } from '../../app/utils/liveRand'
import { NIGHT_MINUTES, runNights } from '../../app/utils/nightOut'
import { nextBackRoomSound } from '../../app/utils/lobbyMachines'

const stubs = { NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' }, UButton: true, UIcon: true, FloorBankrollSetup: true, FloorFeaturedMachine: true, FloorMachineCard: { props: ['def'], template: '<i data-test="card">{{ def.id }}</i>' }, AppStartOver: true }
enableAutoUnmount(afterEach)

describe('the back room', () => {
  const go = vi.fn()
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    setLiveRand(mulberry32(7))
    go.mockReset()
    vi.stubGlobal('navigateTo', go)
    vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('the floor and the room between them hold every machine, once', () => {
    const floor = mount(IndexPage, { global: { stubs } }).findAll('[data-test="card"]').map(c => c.text())
    const room = mount(BackRoom, { global: { stubs } }).findAll('.machine').map(b => b.attributes('data-test')!.slice(5))
    expect(room.every(id => eraOf(id) === 'vintage')).toBe(true)
    expect([...floor, featuredId.value, ...room].sort()).toEqual(FLOOR.map(d => d.id).sort())
  })

  it('one click is one spin', async () => {
    vi.useFakeTimers()
    const room = mount(BackRoom, { global: { stubs } })
    const button = room.find('[data-test="pull-series-e-3line"]')
    expect(button.find('.go').text()).toBe('Pull the handle on Series E 3-Line: $3')
    expect(button.find('svg').attributes('aria-hidden')).toBe('true')
    await button.trigger('click')
    expect(go).toHaveBeenCalledWith('/game')
    const store = useSlotsStore()
    const before = store.bankrollCents
    mount(BallyCabinet)
    vi.advanceTimersByTime(400)
    await flushPromises()
    expect([store.spinning, store.stats.spins]).toEqual([true, 1])
    expect(before + store.unrevealedPayoutCents - store.bankrollCents).toBe(300)
    vi.advanceTimersByTime(4000)
    await flushPromises()
    mount(BallyCabinet) // coming back another way spins nothing
    vi.advanceTimersByTime(4000)
    expect(store.stats.spins).toBe(1)
    expect(takePull('series-e-3line')).toBe(false)
  })

  it('finding it earns Behind the Beads, and the dead things on the wall say what they are', () => {
    const w = mount(BackRoom, { global: { stubs } })
    expect(useTrophyStore().earned).toContain('beads')
    expect(w.find('[data-test="keno"]').attributes('aria-label')).toContain('broken')
    expect(w.find('[data-test="buffet"]').attributes('aria-label')).toContain('Prime rib')
    expect(w.findAll('.photos img')).toHaveLength(8)
  })

  it('the signs show the jackpots you left behind', async () => {
    const store = useSlotsStore()
    store.startSession(100_000)
    store.selectMachine('series-e-multiplier')
    store.machineStates['series-e-multiplier']!.progressive = { kind: 'single', value: 7321, coins: 0 }
    const digits = [...mount(BackRoom, { global: { stubs } }).find('[data-test="pull-series-e-multiplier"] svg').html().matchAll(/>(\d)<\/text>/g)].map(m => m[1]).join('')
    expect(digits).toContain('07321')
  })

  it('the drawings are sound: valid, and every gradient is defined', () => {
    for (const { body } of [threeLine(5000, 1000, 'upper'), multiplier(6000), GIANT]) {
      expect(body).not.toMatch(/undefined|NaN/)
      const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`, 'image/svg+xml')
      expect(doc.querySelector('parsererror')).toBeNull()
      for (const m of body.matchAll(/url\(#([\w-]+)\)/g)) expect(BALLY_DEFS + ROOM_DEFS + body, m[1]).toContain(`id="${m[1]}"`)
    }
    expect(neon('THE BACK ROOM').d.match(/<path/g)).toHaveLength(11)
  })

  it('its sounds all fit their slots, with quiet between them', () => {
    for (const roll of [0, 0.6, 0.9]) {
      const s = nextBackRoomSound(roll)
      expect(s.seconds).toBeGreaterThan(2)
      expect(s.wait).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('the night, on screen', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.stubGlobal('navigateTo', vi.fn())
  })

  it('shows nothing on an ordinary day; asks before you leave; says when it is over', async () => {
    const store = useSlotsStore()
    const w = mount(NightBar)
    expect(w.find('section').exists()).toBe(false)
    store.startNight()
    await flushPromises()
    expect(w.find('[data-test="night-clock"]').text()).toBe('8:00 pm')
    expect(w.find('[data-test="night-cash"]').text()).toBe('$200')
    await w.find('[data-test="night-call"]').trigger('click')
    expect(w.find('[data-test="night-home"]').text()).toBe('Go home now')
    store.night!.minutes = NIGHT_MINUTES
    store.spinning = true // the last spin is still turning
    await flushPromises()
    expect(w.text()).not.toContain('Time to go home')
    store.spinning = false
    await flushPromises()
    expect(w.text()).toContain('Time to go home')
  })

  it('the invitation gives the chance of going broke with every chance of making it', async () => {
    const w = mount(NightInvite)
    expect(w.find('[data-test="goal-odds"]').text()).toMatch(/62 make it and 29 go broke/)
    await w.findAll('input')[1]!.setValue(true) // $250
    expect(w.find('[data-test="goal-odds"]').text()).toMatch(/47 make it and 35 go broke.*almost nobody makes it and almost nobody goes broke/s)
    expect(w.findAll('tbody tr')).toHaveLength(16)
    await w.find('[data-test="walk-in"]').trigger('click')
    expect(useSlotsStore().night!.goalCents).toBe(25_000)
  })

  it('the bar says how far you are, and offers to take it home once you are there', async () => {
    const store = useSlotsStore()
    store.startNight(25_000)
    store.bankrollCents = 18_000
    const w = mount(NightBar)
    expect(w.find('[data-test="night-net"]').text()).toMatch(/Down \$20\s+Goal \$250/)
    store.bankrollCents = 26_000
    await flushPromises()
    expect(w.find('[data-test="night-net"]').text()).toMatch(/Up \$60\s+You made it!/)
    expect(w.find('[data-test="night-call"]').text()).toBe('Take it home')
  })

  it('the postcard states the night plainly and marks you among the thousand', () => {
    const stops = [{ id: 'big-lulu', coins: 1, spins: 20, betCents: 20_000, paidCents: 3000 }]
    const crowd = runNights(stops, -17_000)
    const w = mount(NightPostcard, { props: { card: { id: 1_798_000_000_000, spins: 20, stops, betCents: 20_000, netCents: -17_000, goalCents: 25_000, best: { cents: 3000, id: 'big-lulu', spin: 4 }, averageCents: 2767, crowd } } })
    expect(w.find('[data-test="postcard-net"]').text()).toMatch(/^The night cost you \$170/)
    expect(w.find('[data-test="postcard-goal"]').text()).toContain('Your goal was $250. Not this time.')
    expect(w.text()).toContain('on Big Lulu, spin 4')
    expect(w.text()).toContain('over 20 spins on 1 machine')
    expect(w.text()).toContain('costs $28')
    expect(w.findAll('.is-me')).toHaveLength(1)
    expect(w.findAll('.hist > div')).toHaveLength(crowd.bars.length)
  })
})
