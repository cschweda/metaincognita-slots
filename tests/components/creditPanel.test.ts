// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CreditPanel from '../../app/components/game/CreditPanel.vue'
import { useSlotsStore } from '../../app/stores/slots'

function setup() {
  setActivePinia(createPinia())
  localStorage.clear()
  const store = useSlotsStore()
  store.startSession(100000)
  store.selectMachine('canal-royale')
  const wrapper = mount(CreditPanel, { global: { stubs: { UIcon: true } } })
  return { store, wrapper }
}

describe('CreditPanel last-win gating', () => {
  beforeEach(() => localStorage.clear())

  it('holds the win figure while spinning, reveals it once the reels land (M1)', async () => {
    const { store, wrapper } = setup()
    store.lastOutcome = {
      machineId: 'canal-royale', grid: [], totalPayout: 1030, coinsIn: 25, wins: []
    } as never

    store.spinning = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-test="last-win"]').text()).not.toContain('1,030')

    store.spinning = false
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-test="last-win"]').text()).toContain('1,030')
  })
})

describe('CreditPanel balance — the meter never spoils the spin', () => {
  beforeEach(() => localStorage.clear())

  it('drops by the bet at the press and adds the win only when the reels land', async () => {
    const { store, wrapper } = setup()
    const before = store.creditBalance
    const def = store.currentDef!
    store.spinning = true // what spinOnce does before booking
    store.bookOutcome(def, {
      machineId: def.id, gameKind: 'base', coins: 25, coinsIn: 25, totalPayout: 1030, wins: []
    } as never)
    await wrapper.vm.$nextTick()
    expect(store.creditBalance).toBe(before - 25 + 1030) // the truth is already booked
    expect(wrapper.find('[data-test="credits"]').text()).toBe((before - 25).toLocaleString('en-US'))

    store.revealDone()
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-test="credits"]').text()).toBe((before - 25 + 1030).toLocaleString('en-US'))
    expect(store.unrevealedPayoutCents).toBe(0)
  })
})
