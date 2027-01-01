// @vitest-environment happy-dom
// Bugs found in the review of v0.33.0, each played out the way a visitor would meet it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { mulberry32, nearMisses, initMachineState, spin } from '../app/engine'
import { FLOOR } from '../app/machines'
import { SERIES_E_3LINE } from '../app/machines/series-e-3line'
import AppBroke from '../app/components/AppBroke.vue'
import AutoSpin from '../app/components/game/AutoSpin.vue'
import XrayContent from '../app/components/game/XrayContent.vue'
import NightGoals from '../app/components/night/NightGoals.vue'
import NightPostcard from '../app/components/night/NightPostcard.vue'
import DefaultLayout from '../app/layouts/default.vue'
import GamePage from '../app/pages/game.vue'
import { useTour } from '../app/composables/useTour'
import { goHome, walkIn } from '../app/composables/useNight'
import { DAY_KEY, NIGHT_KEY, STORAGE_KEY, useSlotsStore } from '../app/stores/slots'
import { POSTCARDS_KEPT, TROPHY_KEY, useTrophyStore } from '../app/stores/trophies'
import { setLiveRand } from '../app/utils/liveRand'
import { bookNight, freshNight, PURSE_CENTS, readPostcard, runNights } from '../app/utils/nightOut'
import { BIGGEST_FILE, keepsakesText } from '../app/utils/trophyFile'

enableAutoUnmount(afterEach)
const go = vi.fn()
/** Another tab: its own memory, the same storage. */
function tab() {
  const pinia = createPinia()
  const on = <T>(f: () => T): T => {
    setActivePinia(pinia)
    return f()
  }
  return { on, store: on(() => useSlotsStore()), trophies: on(() => useTrophyStore()) }
}
const play = (id: string, n = 1) => {
  const s = useSlotsStore()
  s.enterMachine(id)
  for (let i = 0; i < n; i++) {
    s.spinOnce()
    s.revealDone()
  }
}
const card = (id: number) => readPostcard({ id, spins: 5, stops: [], betCents: 500, netCents: -100 })!

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  setLiveRand(mulberry32(11))
  go.mockReset()
  vi.stubGlobal('navigateTo', go)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('a night never touches the usual money', () => {
  it('survives going home in two tabs', async () => {
    const a = tab()
    a.on(() => a.store.startSession(99_600))
    await a.on(() => walkIn())
    a.on(() => play('series-e-3line', 2))
    const b = tab()
    b.on(() => b.store.resume())
    expect(b.store.night).not.toBeNull()
    await b.on(() => goHome())
    await a.on(() => goHome())
    const c = tab()
    c.on(() => c.store.resume())
    expect([a.store.bankrollCents, b.store.bankrollCents, c.store.bankrollCents, c.store.night]).toEqual([99_600, 99_600, 99_600, null])
    expect(c.trophies.postcards).toHaveLength(1)
  })

  it('a second tab joins the night already under way', () => {
    const b = tab()
    const a = tab()
    a.on(() => a.store.startSession(50_000))
    a.on(() => a.store.startNight())
    a.on(() => play('series-e-3line', 3))
    b.on(() => b.store.startNight())
    expect(b.store.night!.spins).toBe(3)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).bankrollCents).toBe(50_000)
  })

  it('keeps the usual money when the browser will save nothing more', async () => {
    const a = tab()
    a.on(() => a.store.startSession(98_800))
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    await a.on(() => walkIn())
    a.on(() => play('series-e-3line'))
    await a.on(() => goHome())
    expect(a.store.bankrollCents).toBe(98_800)
    vi.restoreAllMocks()
    const b = tab()
    b.on(() => b.store.resume())
    expect(b.store.bankrollCents).toBe(98_800)
  })

  it('carries over a night begun before the two were kept apart', () => {
    const a = tab()
    a.on(() => a.store.startSession(77_700))
    const day = localStorage.getItem(STORAGE_KEY)!
    a.on(() => a.store.startNight())
    a.on(() => play('series-e-3line', 2))
    const night = localStorage.getItem(NIGHT_KEY)!
    localStorage.clear()
    localStorage.setItem(STORAGE_KEY, night)
    localStorage.setItem(DAY_KEY, day)
    const b = tab()
    b.on(() => b.store.resume())
    expect(b.store.night!.spins).toBe(2)
    b.on(() => b.store.endNight())
    expect([b.store.bankrollCents, localStorage.getItem(DAY_KEY), localStorage.getItem(NIGHT_KEY)]).toEqual([77_700, null, null])
  })

  it('remembers a bankroll dialed but not yet used', () => {
    const s = useSlotsStore()
    s.pendingBankrollCents = 300_000
    s.startNight()
    s.endNight()
    expect(s.pendingBankrollCents).toBe(300_000)
  })

  it('takes no more spins while you are on your way out, and writes one card for two clicks', async () => {
    await walkIn()
    play('series-e-3line', 2)
    let arrive = () => {}
    go.mockImplementation(() => new Promise<void>((r) => {
      arrive = r
    }))
    const first = goHome()
    const second = goHome()
    const store = useSlotsStore()
    store.spinOnce()
    expect(store.night!.spins).toBe(2)
    arrive()
    await Promise.all([first, second])
    expect([store.night, useTrophyStore().postcards.length]).toEqual([null, 1])
  })

  it('still ends after the postcard page failed to load once, with the later spins on the card', async () => {
    await walkIn()
    play('series-e-3line', 2)
    go.mockRejectedValueOnce(new Error('offline'))
    await goHome().catch(() => {})
    play('series-e-3line', 1)
    await goHome()
    expect(useTrophyStore().postcards.map(p => p.spins)).toEqual([3])
  })
})

describe('the other tab', () => {
  function layout(path = '/') {
    vi.stubGlobal('useRoute', () => ({ path, hash: '', query: {} }))
    return mount(DefaultLayout, { global: { stubs: { UIcon: true, AppSoundToggle: true, AppHubLink: true, NuxtLink: true, AppStartOver: true, AppStorageNotice: true } } })
  }
  const removed = (key: string) => window.dispatchEvent(Object.assign(new Event('storage'), { key, newValue: null }))

  it('going home there brings this one home too', async () => {
    const s = useSlotsStore()
    s.startSession(40_000)
    s.startNight()
    layout()
    localStorage.removeItem(NIGHT_KEY)
    removed(NIGHT_KEY)
    await flushPromises()
    expect([s.night, s.bankrollCents]).toEqual([null, 40_000])
  })

  it('clearing everything there clears it here', async () => {
    const s = useSlotsStore()
    const t = useTrophyStore()
    s.startSession(40_000)
    t.guess('big-lulu', 90, 86)
    layout('/game')
    localStorage.clear()
    removed(STORAGE_KEY)
    removed(TROPHY_KEY)
    await flushPromises()
    expect([s.phase, s.bankrollCents, t.answers]).toEqual(['floor', 0, {}])
  })

  it('a lesson opened by its address, with a slash at the end, is ticked too', async () => {
    const w = layout('/learn/myths/')
    const main = w.get('main').element
    Object.defineProperties(main, { scrollTop: { value: 900 }, clientHeight: { value: 600 }, scrollHeight: { value: 1500 } })
    await w.get('main').trigger('scroll')
    expect(useTrophyStore().lessons).toEqual(['/learn/myths'])
  })
})

describe('a loaded copy only ever adds', () => {
  const copy = (ids: number[]) => JSON.stringify({ app: 'metaincognita-slots', postcards: ids.map(card) })
  it('never pushes out a card of your own, however many it holds', () => {
    const t = useTrophyStore()
    t.postcards = Array.from({ length: POSTCARDS_KEPT - 2 }, (_, i) => card(i + 1))
    const found = t.addFrom(copy(Array.from({ length: 50 }, (_, i) => 100_000 + i)))!
    expect(found.postcards).toBe(2)
    expect(t.postcards).toHaveLength(POSTCARDS_KEPT)
    expect(t.postcards[0]!.id).toBe(1)
    expect(t.addFrom(copy([500_000]))!.postcards).toBe(0)
    expect(t.postcards[0]!.id).toBe(1)
  })
  it('leaves out repeats and cards from the future', () => {
    const t = useTrophyStore()
    expect(t.addFrom(copy([7, 7, Date.now() + 9 * 86_400_000]))!.postcards).toBe(1)
  })
  it('a full shelf fits back in through the door it left by', () => {
    const t = useTrophyStore()
    const stops = Array.from({ length: 40 }, () => ({ id: 'series-e-multiplier', coins: 3, spins: 200, betCents: 100_000, paidCents: 100_000 }))
    t.postcards = Array.from({ length: POSTCARDS_KEPT }, (_, i) => ({ ...card(i + 1), stops }))
    expect(keepsakesText(t).length).toBeLessThan(BIGGEST_FILE)
    expect(keepsakesText(t)).not.toContain('\n')
  })
})

describe('out of money', () => {
  it('says what it cost and offers a fresh start, only when nothing here will take a bet', async () => {
    const s = useSlotsStore()
    s.startSession(100_000)
    const w = mount(AppBroke, { global: { stubs: { AppStartOver: { template: '<button data-test="start-over" />' } } } })
    expect(w.find('[data-test="broke"]').exists()).toBe(false)
    s.bankrollCents = 0
    s.stats.totalInCents = 250_000
    s.stats.totalOutCents = 150_000
    await flushPromises()
    expect(w.text()).toContain('You bet $2,500 in all and got $1,500 back')
    expect(w.find('[data-test="start-over"]').exists()).toBe(true)
    s.spinning = true
    await flushPromises()
    expect(w.find('[data-test="broke"]').exists()).toBe(false)
  })
  it('names only things you can really do', () => {
    const s = useSlotsStore()
    s.startSession(100)
    s.selectMachine('big-lulu')
    s.spinOnce()
    expect(s.liveAnnouncement).toMatch(/not enough money/i)
    expect(s.liveAnnouncement).not.toMatch(/end the session|rebuild/)
  })
})

describe('a link to a machine', () => {
  afterEach(() => vi.dynamicImportSettled())
  const open = (m: string) => {
    vi.stubGlobal('useRoute', () => ({ query: { m } }))
    shallowMount(GamePage)
    return useSlotsStore()
  }
  it('opens it for a first-time visitor', () => {
    const s = open('thunderhoof')
    expect([s.currentMachineId, s.phase, s.bankrollCents]).toEqual(['thunderhoof', 'playing', 100_000])
    expect(go).not.toHaveBeenCalled()
  })
  it('sends an unknown name to the floor, without starting anything', () => {
    expect(open('no-such-machine').phase).toBe('floor')
    expect(go).toHaveBeenCalledWith('/')
  })
  it('holding the space bar does not scroll the machine away', () => {
    open('thunderhoof')
    const e = new KeyboardEvent('keydown', { code: 'Space', repeat: true, cancelable: true })
    window.dispatchEvent(e)
    expect(e.defaultPrevented).toBe(true)
  })
})

describe('what the words say', () => {
  it('the odds are for people who leave once they have their goal', () => {
    const w = mount(NightGoals, { props: { modelValue: 22_000 } })
    expect(w.get('[data-test="goal-odds"]').text()).toContain('go home the moment they reach $220')
    expect(w.text()).not.toContain('look at Big Lulu') // 51 make it and 49 don't
    expect(mount(NightGoals, { props: { modelValue: 30_000 } }).text()).toContain('look at Big Lulu')
  })

  it('the postcard counts everyone who had the goal at some point, as the invitation does', () => {
    const c = runNights([{ id: 'big-lulu', coins: 1, spins: 240, betCents: 0, paidCents: 0 }], 0, 1000, 22_000)
    expect(c.reached).toBeGreaterThan(450)
    expect(c.reached).toBeLessThan(570)
  })

  it('a short night still has an average cost', () => {
    const c = { ...card(5), averageCents: 14 }
    expect(mount(NightPostcard, { props: { card: { ...c, crowd: runNights([], 0, 10) } } }).text()).toContain('costs $0.14')
  })

  it('never tells a jackpot winner that the symbol means nothing', () => {
    const state = initMachineState(SERIES_E_3LINE)
    const rand = mulberry32(3)
    const top = SERIES_E_3LINE.paytable.filter(e => e.symbol === SERIES_E_3LINE.paytable[0]!.symbol).map(e => e.id)
    let seen = 0
    for (let i = 0; i < 60_000; i++) {
      const out = spin(SERIES_E_3LINE, state, 3, rand)
      if (!out.wins.some(x => top.includes(x.entryId))) continue
      seen++
      expect(nearMisses(SERIES_E_3LINE, out)).toEqual([])
    }
    expect(seen).toBeGreaterThan(0)
  })

  it('the X-ray says when its payback leaves the jackpot\'s growth out', async () => {
    const s = useSlotsStore()
    s.startSession(100_000)
    s.selectMachine('sevens-ablaze')
    const w = mount(XrayContent)
    await flushPromises()
    expect(w.get('[data-test="xray-payback"]').text()).toContain('jackpot at its starting value')
    s.selectMachine('thunderhoof')
    await flushPromises()
    expect(w.get('[data-test="xray-payback"]').text()).not.toContain('starting value')
  })

  it('a new bet does not reprice the spins already played', async () => {
    useTour().stop()
    const s = useSlotsStore()
    s.startSession(10_000_000)
    s.selectMachine('wonder-wheel')
    useTrophyStore().sawAnswer('wonder-wheel')
    const w = mount(AutoSpin)
    await flushPromises()
    await w.get('[data-test="auto-start"]').trigger('click')
    await flushPromises()
    const line = () => /average cost of this much play is (\$\d+\.\d\d)/.exec(w.text())?.[1]
    const before = line()
    expect(before).toBe('$0.06')
    s.revealDone()
    s.currentState!.wheel!.pending = false
    s.setBet(1)
    await flushPromises()
    expect(line()).toBe(before)
  })
})

it('a bonus played later is booked to the machine that gave it', () => {
  const night = freshNight()
  const herd = FLOOR.find(d => d.id === 'thunderhoof')!
  const other = FLOOR.find(d => d.id === 'canal-royale')!
  const out = (gameKind: string, coinsIn: number, totalPayout: number) => ({ gameKind, coinsIn, totalPayout }) as Parameters<typeof bookNight>[2]
  bookNight(night, herd, out('base', 40, 0), 40)
  bookNight(night, other, out('base', 25, 0), 25)
  bookNight(night, herd, out('free-spin', 0, 90), 40)
  bookNight(night, herd, out('free-spin', 0, 30), 40)
  expect(night.stops.map(s => [s.id, s.paidCents])).toEqual([['thunderhoof', 120], ['canal-royale', 0]])
  expect(night.best).toEqual({ cents: 120, id: 'thunderhoof', spin: 1 })
})

it('every night has its own number', () => {
  expect(freshNight().id).toBeGreaterThan(1_700_000_000_000)
  expect(PURSE_CENTS).toBe(20_000)
  expect(FLOOR).toHaveLength(17)
})
