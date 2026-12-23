// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import StatsModal from '../../app/components/game/StatsModal.vue'
import { freeSpinLog, useCascade } from '../../app/composables/useCascade'
import { FLOOR } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'
import { isFreePlay } from '../../app/utils/freePlay'

const stubs = {
  UModal: { props: ['open', 'title', 'description'], template: '<div><h2>{{ title }}</h2><slot name="body" /></div>' },
  UButton: { template: '<button v-bind="$attrs"><slot /></button>' }
}
const open = () => mount(StatsModal, { props: { open: true }, global: { stubs } })

describe('StatsModal', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it.each(FLOOR.filter(d => !isFreePlay(d)).map(d => d.id))('lists every spin on %s, and the totals match the money', async (id) => {
    const store = useSlotsStore()
    store.startSession(10_000_000)
    store.selectMachine(id)
    const w = open()
    expect(w.find('[data-test="stats-empty"]').exists()).toBe(true)
    for (let i = 0; i < 60; i++) {
      store.spinOnce(store.currentDef!.family === 'pachislo' ? [0, 0, 0] : undefined)
      store.revealDone()
    }
    await w.vm.$nextTick()
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(60)
    const shown = Number(w.find('[data-test="stats-net"]').text().replace(/[$,+]/g, ''))
    expect(Math.round(shown * 100)).toBe(store.bankrollCents - 10_000_000)
  })

  it('keeps a spin back until its reels stop', async () => {
    const store = useSlotsStore()
    store.startSession(100_000)
    store.selectMachine('canal-royale')
    const w = open()
    store.spinOnce()
    await w.vm.$nextTick()
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(0)
    store.revealDone()
    await w.vm.$nextTick()
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(1)
  })

  it('shows only this machine, and filters won from lost', async () => {
    const store = useSlotsStore()
    store.startSession(100_000)
    const rec = (id: number, machineId: string, payoutCents: number) => ({ id, machineId, gameKind: 'base', coins: 25, coinsInCents: 25, payoutCents, entryIds: [], t: 0 })
    store.history = [rec(1, 'canal-royale', 0), rec(2, 'dragons-hoard', 500), rec(3, 'canal-royale', 75), rec(4, 'canal-royale', 10)]
    store.nextRecordId = 5
    store.selectMachine('canal-royale')
    const w = open()
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(3)
    expect(w.find('[data-test="stats-won"]').text()).toBe('+$0.50')
    expect(w.find('[data-test="stats-lost"]').text()).toBe('-$0.40')
    expect(w.find('[data-test="stats-short"]').text()).toContain('1 of the lost spins')
    await w.find('[data-test="stats-filter-won"]').trigger('click')
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(1)
    await w.find('[data-test="stats-filter-lost"]').trigger('click')
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(2)
  })

  it('counts free play on Temple of Gold, and starts over on the next visit', async () => {
    vi.useFakeTimers()
    const store = useSlotsStore()
    store.selectMachine('temple-of-gold')
    const scope = effectScope()
    const c = scope.run(() => useCascade())!
    const w = open()
    for (let i = 0; i < 5; i++) {
      const done = c.spin()
      await vi.advanceTimersByTimeAsync(1)
      expect(w.findAll('[data-test="stats-row"]')).toHaveLength(i)
      await vi.advanceTimersByTimeAsync(30_000)
      await done
    }
    expect(w.findAll('[data-test="stats-row"]')).toHaveLength(5)
    expect(freeSpinLog.value.reduce((a, r) => a + r.payoutCents - r.coinsInCents, 0)).toBe(c.netCents.value)
    scope.stop()
    effectScope().run(() => useCascade())
    expect(freeSpinLog.value).toHaveLength(0)
    vi.useRealTimers()
  })
})
