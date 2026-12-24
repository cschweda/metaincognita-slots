// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import VisitTicket from '../../app/components/floor/VisitTicket.vue'
import { freeSpinLog } from '../../app/composables/useCascade'
import { beginVisit, clearTicket, endVisit, ticket } from '../../app/composables/useVisit'
import { useSlotsStore } from '../../app/stores/slots'

function play(n: number): void {
  const store = useSlotsStore()
  for (let i = 0; i < n; i++) {
    store.spinOnce()
    store.revealDone()
  }
}

describe('leaving a machine', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    clearTicket()
  })

  it('prints a ticket for this visit only, and it can be tossed', async () => {
    const store = useSlotsStore()
    store.startSession(1_000_000)
    store.selectMachine('diamond-doubler')
    play(20) // an earlier visit
    beginVisit()
    const before = store.bankrollCents
    play(12)
    await endVisit()
    await flushPromises()
    expect(ticket.value).toMatchObject({ spins: 12, betCents: 3600 })
    expect(ticket.value!.paidCents - ticket.value!.betCents).toBe(store.bankrollCents - before)
    const w = mount(VisitTicket)
    expect(w.text()).toContain('Diamond Doubler')
    expect(w.find('[data-test="ticket-keep"]').text()).toMatch(/keeps about \$1\.89 on average/)
    await w.find('[data-test="ticket-toss"]').trigger('click')
    expect(w.find('[data-test="ticket"]').exists()).toBe(false)
  })

  it('prints nothing after a few spins, except on the tour', async () => {
    const store = useSlotsStore()
    store.startSession(1_000_000)
    store.selectMachine('big-lulu')
    beginVisit()
    play(5)
    await endVisit()
    expect(ticket.value).toBeNull()
    beginVisit()
    play(5)
    await endVisit(1)
    expect(ticket.value).toMatchObject({ spins: 5, era: 'vintage' })
  })

  it('tears up the old ticket when you sit down again', async () => {
    const store = useSlotsStore()
    store.startSession(1_000_000)
    store.selectMachine('diamond-doubler')
    beginVisit()
    play(10)
    const printing = endVisit()
    beginVisit()
    await printing
    expect(ticket.value).toBeNull() // the late average must not bring it back
  })

  it('says free play cost nothing', async () => {
    const store = useSlotsStore()
    store.selectMachine('temple-of-gold')
    beginVisit()
    freeSpinLog.value = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, machineId: 'temple-of-gold', gameKind: 'base', coins: 100, coinsInCents: 100, payoutCents: 40, entryIds: [], t: 0 }))
    await endVisit()
    const w = mount(VisitTicket)
    expect(w.find('[data-test="ticket-net"]').text()).toBe('You\'d have left $6 behind')
    expect(w.text()).toContain('Free play. In real money you\'d have bet $10, and got back $4')
  })
})
