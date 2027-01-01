// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CabinetDeck from '../app/components/cabinet/CabinetDeck.vue'
import ParSheetModal from '../app/components/game/ParSheetModal.vue'
import { useReelSpin } from '../app/composables/useReelSpin'
import { useSpinControls } from '../app/composables/useSpinControls'
import { useSlotsStore } from '../app/stores/slots'

const bank = { spinStart: vi.fn(), reelStop: vi.fn(), reveal: vi.fn() }
vi.mock('../app/utils/soundBank', () => ({ voiceFor: () => bank }))
const reduced = ref(false)
vi.mock('../app/composables/useReducedMotion', () => ({ useReducedMotion: () => reduced }))
enableAutoUnmount(afterEach)

describe('quick stop', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    setActivePinia(createPinia())
    reduced.value = false
    vi.clearAllMocks()
  })
  afterEach(() => vi.useRealTimers())

  function sit(skip = false) {
    const store = useSlotsStore()
    store.startSession(100_000)
    store.selectMachine('diamond-doubler')
    let reels!: ReturnType<typeof useReelSpin>
    let controls!: ReturnType<typeof useSpinControls>
    mount(defineComponent({
      setup() {
        reels = useReelSpin({ reelCount: () => 3, visibleRows: 3, grid: () => store.lastOutcome?.grid ?? [['A'], ['B'], ['C']], filler: () => ['A'], skip: () => skip })
        controls = useSpinControls()
        return () => h('div')
      }
    }))
    return { store, reels, controls }
  }

  it('a second press lands the reels at once, on the result already booked', async () => {
    const { store, reels, controls } = sit()
    controls.press()
    await nextTick()
    const booked = JSON.stringify([store.bankrollCents, store.lastOutcome, store.history])
    vi.advanceTimersByTime(300)
    controls.press()
    await nextTick()
    expect(store.spinning).toBe(false)
    expect(reels.revealed.value).toBe(3)
    expect(reels.strips.value).toEqual(store.lastOutcome!.grid)
    expect(JSON.stringify([store.bankrollCents, store.lastOutcome, store.history])).toBe(booked)
    vi.advanceTimersByTime(5000)
    expect(bank.reveal).toHaveBeenCalledTimes(1)
    expect(store.stats.spins).toBe(1)
  })

  it('a nervous double click is not a stop', async () => {
    const { store, controls } = sit()
    controls.press()
    await nextTick()
    vi.advanceTimersByTime(60)
    controls.press()
    await nextTick()
    expect(store.spinning).toBe(true)
  })

  it('the button says STOP while it can, and only on reels', async () => {
    const { store, controls } = sit()
    const deck = mount(CabinetDeck, { props: { compact: false, message: '', paid: '0', free: false, spinLabel: 'SPIN', demoOpen: false } })
    const b = deck.get('[data-test="spin"]')
    expect(b.text()).toBe('SPIN')
    await b.trigger('click')
    await nextTick()
    expect(b.text()).toBe('STOP')
    expect(b.attributes('disabled')).toBeUndefined()
    vi.advanceTimersByTime(300)
    await b.trigger('click')
    await nextTick()
    expect([store.spinning, b.text()]).toEqual([false, 'SPIN'])
    expect(controls.canStop.value).toBe(false)
  })

  it('a turn of the wheel can\'t be cut short', async () => {
    const { store, controls } = sit(true)
    controls.press()
    await nextTick()
    vi.advanceTimersByTime(300)
    expect(controls.canStop.value).toBe(false)
    controls.press()
    await nextTick()
    expect(store.spinning).toBe(true)
  })
})

it('the PAR sheet fits all five reels: the symbol is named once a row', async () => {
  setActivePinia(createPinia())
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine('sugar-town')
  const w = mount(ParSheetModal, { props: { open: true }, global: { stubs: { UModal: { template: '<div><slot name="body" /></div>' }, UButton: { template: '<button><slot /></button>' } } } })
  const cells = w.findAll('tbody tr')[0]!.findAll('td')
  expect(cells).toHaveLength(6)
  for (const c of cells.slice(1)) expect(c.text()).toMatch(/^× \d+$/)
})
