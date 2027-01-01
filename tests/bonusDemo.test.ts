// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { watch } from 'vue'
import BonusDemo from '../app/components/game/BonusDemo.vue'
import CabinetDeck from '../app/components/cabinet/CabinetDeck.vue'
import { mulberry32, nextSpinCost } from '../app/engine'
import { FLOOR } from '../app/machines'
import { useSlotsStore } from '../app/stores/slots'
import { useTrophyStore } from '../app/stores/trophies'
import { findBonus, hasBonus } from '../app/utils/bonusDemo'
import { reseedLiveRand, setLiveRand } from '../app/utils/liveRand'

enableAutoUnmount(afterEach)
const WITH = ['canal-royale', 'dragons-hoard', 'high-roller-row', 'potion-party', 'ruby-of-gargoyle', 'sugar-town', 'thunder-vault', 'thunderhoof', 'wonder-wheel', 'yeti-peak']
const modal = { UModal: { props: ['open', 'title'], emits: ['update:open'], template: '<div v-if="open" role="dialog"><h2>{{ title }}</h2><slot name="body" /></div>' }, UButton: { template: '<button><slot /></button>' } }

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  setLiveRand(mulberry32(3)) // your own spin must not happen to start a bonus
})
afterEach(() => {
  reseedLiveRand()
  vi.useRealTimers()
})

describe('finding a bonus to show', () => {
  it('knows which machines have one', () => {
    expect(FLOOR.filter(hasBonus).map(d => d.id).sort()).toEqual(WITH)
  })

  it.each(WITH)('%s: the spin it hands over really starts the bonus, and the spins before it are counted', (id) => {
    const def = FLOOR.find(d => d.id === id)!
    const a = findBonus(def, 5)!
    const b = findBonus(def, 5)!
    expect([a.spins, a.backCents]).toEqual([b.spins, b.backCents])
    expect(a.spins).toBeGreaterThan(0)
    expect(a.spentCents).toBe(a.spins * def.maxCoins * def.denominationCents)
    expect(nextSpinCost(def, a.state, def.maxCoins)).toBe(def.maxCoins)
  })
})

describe('the demonstration', () => {
  function sit(id: string) {
    const store = useSlotsStore()
    store.startSession(50_000)
    store.selectMachine(id)
    store.spinOnce()
    store.revealDone()
    return store
  }
  /** Everything that is yours. */
  const yours = (s: ReturnType<typeof useSlotsStore>) => JSON.stringify([s.saveData(), s.lastOutcome, s.stats, localStorage.getItem('slots-simulator-session'), useTrophyStore().$state])

  it.each(WITH)('%s: plays a whole bonus and leaves everything of yours alone', (id) => {
    const store = sit(id)
    const before = yours(store)
    store.startDemo(7)
    expect(store.demo).not.toBeNull()
    let spins = 0
    while (!store.demo!.done && spins++ < 2000) {
      store.revealDone()
      store.spinOnce()
    }
    store.revealDone()
    expect(store.demo!.done).toBe(true)
    expect(spins).toBeGreaterThan(0)
    store.setBet(1)
    store.spinOnce() // over: nothing more happens until you go back
    expect(store.spinning).toBe(false)
    store.endDemo()
    expect(yours(store)).toBe(before)
  })

  it('works with no money left, and not in the middle of a bonus of your own', () => {
    const store = sit('thunderhoof')
    store.bankrollCents = 0
    store.startDemo(7)
    expect(store.demo).not.toBeNull()
    store.endDemo()
    store.machineStates.thunderhoof!.videoFeature = { kind: 'freeSpins', remaining: 3 } as never
    store.startDemo(7)
    expect(store.demo).toBeNull()
  })

  it('moving to another machine ends it', () => {
    const store = sit('thunderhoof')
    store.startDemo(7)
    store.selectMachine('sevens-ablaze')
    expect([store.demo, store.spinning]).toEqual([null, false])
  })

  it('plays by itself, says it is not your money, and ends with what it took', async () => {
    vi.useFakeTimers()
    const store = sit('thunderhoof')
    watch(() => store.spinning, (s) => {
      if (s) setTimeout(() => store.revealDone(), 1500)
    }, { flush: 'sync' })
    const w = mount(BonusDemo, { global: { stubs: modal } })
    expect(w.text()).toBe('')
    store.startDemo(7)
    await flushPromises()
    expect(w.text()).toContain('not your money')
    const { spins } = store.demo!
    await vi.advanceTimersByTimeAsync(400_000)
    expect(store.demo!.done).toBe(true)
    expect(w.get('[role="dialog"]').text()).toContain(`${spins} spins`)
    await w.get('[data-test="demo-back"]').trigger('click')
    expect(store.demo).toBeNull()
  })

  it('a bonus on the very first spin is called luck, and counts one bet', async () => {
    const store = sit('wonder-wheel')
    const def = store.currentDef!
    const seed = Array.from({ length: 5000 }, (_, i) => i).find(i => findBonus(def, i)!.spins === 1)!
    store.startDemo(seed)
    const w = mount(BonusDemo, { global: { stubs: modal } })
    while (!store.demo!.done) {
      store.spinOnce()
      store.revealDone()
    }
    await flushPromises()
    const said = w.get('[role="dialog"]').text()
    expect(said).toContain('very first spin')
    expect(said).toContain('That bet cost')
    expect(said).not.toContain('spins before')
  })

  it('has its button on machines with a bonus only', () => {
    const deck = () => mount(CabinetDeck, { props: { compact: false, message: '', paid: '0', free: false, spinLabel: 'SPIN', demoOpen: false } })
    const store = sit('thunderhoof')
    const w = deck()
    expect(w.get('[data-test="see-bonus"]').text()).toBe('See the bonus')
    store.selectMachine('sevens-ablaze')
    expect(deck().find('[data-test="see-bonus"]').exists()).toBe(false)
  })
})
