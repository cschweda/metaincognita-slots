// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppStartOver from '../../app/components/AppStartOver.vue'
import { useSlotsStore } from '../../app/stores/slots'
import { sessionCsv, sessionFileName } from '../../app/utils/sessionFile'

const stubs = {
  UModal: { props: ['open', 'title', 'description'], template: '<div v-if="open"><slot name="body" /></div>' },
  UButton: { template: '<button v-bind="$attrs"><slot /></button>' }
}

function played() {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine('diamond-doubler')
  for (let i = 0; i < 12; i++) {
    store.spinOnce()
    store.revealDone()
  }
  return store
}

describe('Start over', () => {
  const go = vi.fn(() => Promise.resolve())
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    go.mockClear()
    vi.stubGlobal('navigateTo', go)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('is not offered when there is no session', () => {
    expect(mount(AppStartOver, { global: { stubs } }).find('[data-test="start-over"]').exists()).toBe(false)
  })

  it('asks first, and Keep playing changes nothing', async () => {
    const store = played()
    const bankroll = store.bankrollCents
    const w = mount(AppStartOver, { global: { stubs } })
    await w.find('[data-test="start-over"]').trigger('click')
    expect(store.phase).toBe('playing')
    await w.find('[data-test="start-over-cancel"]').trigger('click')
    expect(w.find('[data-test="start-over-body"]').exists()).toBe(false)
    expect([store.phase, store.bankrollCents, store.history.length]).toEqual(['playing', bankroll, 12])
  })

  it('clears the bankroll, the records and the saved copy, from the floor', async () => {
    const store = played()
    expect(localStorage.length).toBe(1)
    const w = mount(AppStartOver, { global: { stubs } })
    await w.find('[data-test="start-over"]').trigger('click')
    await w.find('[data-test="start-over-confirm"]').trigger('click')
    await flushPromises()
    expect(go).toHaveBeenCalledWith('/')
    expect([store.phase, store.bankrollCents, store.history.length, store.stats.spins, store.stats.totalInCents]).toEqual(['floor', 0, 0, 0, 0])
    expect([store.perMachine, store.machineStates]).toEqual([{}, {}])
    expect(localStorage.length).toBe(0)
  })

  it('waits for the reels to stop', async () => {
    const store = played()
    store.spinOnce()
    const w = mount(AppStartOver, { global: { stubs } })
    expect(w.find('[data-test="start-over"]').attributes('disabled')).toBeDefined()
  })

  it('saves a copy without ending the session', async () => {
    const store = played()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
    const w = mount(AppStartOver, { global: { stubs } })
    await w.find('[data-test="start-over"]').trigger('click')
    await w.find('[data-test="start-over-save"]').trigger('click')
    expect(click).toHaveBeenCalledOnce()
    expect(w.text()).toMatch(/slots-session-.*\.csv/)
    expect(store.history).toHaveLength(12)
  })
})

describe('the saved session file', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('has every spin, and its totals add up', () => {
    const store = played()
    const lines = sessionCsv(store).trimEnd().split('\r\n')
    const at = lines.findIndex(l => l.startsWith('Spin,Time,'))
    const spins = lines.slice(at + 1).map(l => l.split(','))
    expect(spins).toHaveLength(12)
    const net = spins.reduce((a, r) => a + Math.round(Number(r[6]) * 100), 0)
    expect(net).toBe(store.bankrollCents - 100_000)
    expect(lines).toContain('Started with,1000.00')
    expect(lines).toContain(`Bankroll now,${(store.bankrollCents / 100).toFixed(2)}`)
    expect(lines.some(l => l.startsWith('Diamond Doubler,12,'))).toBe(true)
  })

  it('says so when older spins have dropped off', () => {
    const store = played()
    store.history.splice(0, 5)
    expect(sessionCsv(store)).toContain('Only the latest 7 spins are listed')
  })

  it('quotes text that would break a spreadsheet, and names files by date', () => {
    const csv = sessionCsv({ bankrollCents: 0, stats: { spins: 0, totalInCents: 0, totalOutCents: 0, netPeakCents: 0, maxDrawdownCents: 0 }, perMachine: { 'a "b", c': { inCents: 0, outCents: 0, cycles: 0 } }, history: [] })
    expect(csv).toContain('"a ""b"", c",0,')
    expect(sessionFileName(new Date(2026, 0, 2, 3, 4, 5))).toBe('slots-session-2026-01-02-030405.csv')
  })
})
