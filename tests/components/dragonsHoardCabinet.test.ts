// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DragonsHoardCabinet from '../../app/components/cabinet/dragons-hoard/DragonsHoardCabinet.vue'
import { DRAGON_DEFS, DRAGON_SYMBOLS } from '../../app/components/cabinet/dragons-hoard/art'
import { cabinetFor } from '../../app/components/cabinet/registry'
import { ALL_MACHINES } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'

function setup(cents = 100_000) {
  const store = useSlotsStore()
  store.startSession(cents)
  store.selectMachine('dragons-hoard')
  const wrapper = mount(DragonsHoardCabinet)
  const at = (t: string) => wrapper.find(`[data-test="${t}"]`)
  return { store, wrapper, at }
}

describe('Dragon\'s Hoard cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('is registered; a machine nobody made is not', () => {
    expect(cabinetFor('dragons-hoard')).not.toBeNull()
    expect(cabinetFor('no-such-machine')).toBeNull()
    expect(cabinetFor(null)).toBeNull()
  })

  it('has art for every symbol, and every gradient it uses is defined', () => {
    const def = ALL_MACHINES.find(m => m.id === 'dragons-hoard')!
    for (const id of Object.keys(def.symbols)) expect(DRAGON_SYMBOLS[id], id).toBeTruthy()
    const used = new Set([...Object.values(DRAGON_SYMBOLS).join('').matchAll(/url\(#([\w-]+)\)/g)].map(m => m[1]))
    for (const id of used) expect(DRAGON_DEFS, id).toContain(`id="${id}"`)
  })

  it('signs quote the real pay table', () => {
    const { wrapper } = setup()
    expect(wrapper.findAll('[data-test="sign"]').map(s => s.text())).toEqual([
      '5 Dragons 272', '5 Phoenix 162', '3 Ingots 8 FREE', 'Ways to win 243'
    ])
  })

  it('keeps the result secret until the last reel lands', async () => {
    const { store, wrapper, at } = setup()
    await at('spin').trigger('click')
    expect(store.lastOutcome).not.toBeNull()
    vi.advanceTimersByTime(1500)
    await flushPromises()
    expect(at('message').text()).toBe('Good luck…')
    expect(at('paid').text()).toBe('…')
    expect(wrapper.find('.is-hit').exists()).toBe(false)
    vi.advanceTimersByTime(1500)
    await flushPromises()
    expect(at('paid').text()).toBe(String(store.lastOutcome!.totalPayout))
    expect(at('message').text()).toMatch(/You're (up|down)|broke even/)
  })

  it('How this pays never spins or costs anything, and a spin closes it', async () => {
    const { store, wrapper, at } = setup()
    const before = store.bankrollCents
    await at('how').trigger('click')
    expect(at('how-path').exists()).toBe(true)
    expect(at('how-text').text()).toContain('243 ways')
    expect(at('message').text()).toContain('example')
    const lit = wrapper.findAll('.is-hit').map(c => c.attributes('aria-label'))
    expect(lit).toEqual(['Dragon', 'Dragon', 'Dragon']) // the example must match
    vi.advanceTimersByTime(4000)
    await flushPromises()
    expect(store.bankrollCents).toBe(before)
    expect(store.lastOutcome).toBeNull()
    await at('spin').trigger('click')
    expect(at('how-path').exists()).toBe(false)
    expect(store.lastOutcome).not.toBeNull()
    expect(at('how').attributes('disabled')).toBeDefined()
    wrapper.unmount()
  })

  it('disables Spin and says why when out of credits', () => {
    const { at } = setup(10)
    expect(at('spin').attributes('disabled')).toBeDefined()
    expect(at('message').text()).toContain('Out of credits')
  })

  it('shows a restored result without celebrating it again', async () => {
    const { store, wrapper } = setup()
    store.spinOnce()
    store.revealDone()
    store.lastOutcome = { ...store.lastOutcome!, totalPayout: 5000 }
    wrapper.unmount()
    const again = mount(DragonsHoardCabinet)
    await flushPromises()
    expect(again.find('[data-test="paid"]').text()).toBe('5,000')
    expect(again.find('.vc-big').exists()).toBe(false)
  })

  it('stops its timers when left mid-spin', async () => {
    const { store, wrapper, at } = setup()
    await at('spin').trigger('click')
    wrapper.unmount()
    expect(store.spinning).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})
