// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { watch } from 'vue'
import AutoSpin from '../../app/components/game/AutoSpin.vue'
import { autoRunning } from '../../app/composables/useAutoSpin'
import { useTour } from '../../app/composables/useTour'
import { nextSpinCost } from '../../app/engine'
import { FLOOR } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'
import { useTrophyStore } from '../../app/stores/trophies'

enableAutoUnmount(afterEach)
const REELS_MS = 1500

function sitDown(id: string, bankroll = 10_000_000) {
  const store = useSlotsStore()
  store.startSession(bankroll)
  store.selectMachine(id)
  // stands in for the cabinet: the reels take a while, then report back
  watch(() => store.spinning, (s) => {
    if (s) setTimeout(() => store.revealDone(), REELS_MS)
  }, { flush: 'sync' })
  const w = mount(AutoSpin)
  const press = (t: string) => w.find(`[data-test="${t}"]`).trigger('click')
  return { store, w, press }
}
const paidCount = () => useSlotsStore().history.filter(r => r.coinsInCents > 0).length

describe('automatic spinning', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    setActivePinia(createPinia())
    useTour().stop()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it.each(FLOOR.filter(d => d.family !== 'pachislo' && d.family !== 'cascade').map(d => d.id))('plays exactly the spins you asked for on %s, and finishes any bonus', async (id) => {
    const { store, w, press } = sitDown(id)
    await press('auto-10')
    await press('limit-0')
    await press('auto-start')
    await vi.advanceTimersByTimeAsync(3_000_000)
    expect(autoRunning.value).toBe(false)
    expect(paidCount()).toBe(10)
    expect(nextSpinCost(store.currentDef!, store.currentState!, store.currentBet)).toBeGreaterThan(0)
    expect(w.find('[data-test="auto-status"]').text()).toBe('Done: 10 spins played.')
    const net = store.stats.totalInCents - store.stats.totalOutCents
    expect(w.find('[data-test="meter"]').text()).toContain((Math.abs(net) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 }))
  })

  it('has no endless setting, and stays away from Stock Rush and Temple of Gold', () => {
    const { w } = sitDown('thunderhoof')
    expect(w.findAll('fieldset')[0]!.findAll('button').map(b => b.text())).toEqual(['10', '25', '50'])
    for (const id of ['stock-rush', 'temple-of-gold']) expect(sitDown(id).w.find('[data-test="auto"]').exists()).toBe(false)
  })

  it('stops when you are down as much as you said', async () => {
    const { store, w, press } = sitDown('big-lulu')
    const book = store.bookOutcome
    store.bookOutcome = (d, out) => book.call(store, d, { ...out, totalPayout: 0, wins: [] }) // nothing pays
    await press('auto-50')
    await press('limit-5')
    await press('auto-start')
    await vi.advanceTimersByTimeAsync(600_000)
    const down = store.stats.totalInCents - store.stats.totalOutCents
    expect(paidCount()).toBe(5)
    expect(down).toBe(5 * 1000)
    expect(w.find('[data-test="auto-status"]').text()).toContain('you\'re down $50.00')
  })

  it('stops when the money runs out, and when you change the bet', async () => {
    const a = sitDown('big-lulu', 1500)
    await a.press('limit-0')
    await a.press('auto-start')
    a.store.bankrollCents = 0
    await vi.advanceTimersByTimeAsync(10_000)
    expect([autoRunning.value, a.w.find('[data-test="auto-status"]').text()]).toEqual([false, expect.stringContaining('not enough money')])
    const b = sitDown('diamond-doubler')
    await b.press('auto-start')
    await vi.advanceTimersByTimeAsync(REELS_MS + 100)
    b.store.setBet(1)
    await vi.advanceTimersByTimeAsync(10_000)
    expect(b.w.find('[data-test="auto-status"]').text()).toContain('you changed the bet')
    expect(paidCount()).toBe(1)
  })

  it('waits while a window is open or the tab is hidden, and carries on after', async () => {
    const { w, press } = sitDown('diamond-doubler')
    await press('auto-start')
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    dialog.dataset.state = 'open'
    document.body.append(dialog)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(paidCount()).toBe(1)
    expect(w.text()).toContain('Paused')
    dialog.remove()
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(paidCount()).toBe(1)
    hidden.mockReturnValue(false)
    await vi.advanceTimersByTimeAsync(5000)
    expect(paidCount()).toBeGreaterThan(1)
    // the wait is not counted as slow play
    await vi.advanceTimersByTimeAsync(5000)
    const hourly = Number(/bet \$([\d,.]+) an hour/.exec(w.text())![1]!.replace(/,/g, ''))
    expect(hourly).toBeGreaterThan(3 * 3_600_000 / (REELS_MS + 3300) - 1)
    expect(hourly).toBeLessThan(3 * 3_600_000 / REELS_MS)
  })

  it('never shows a win before the reels stop, and Stop means stop', async () => {
    const { store, w, press } = sitDown('diamond-doubler')
    await press('auto-start')
    expect(w.find('[data-test="meter"]').text()).toContain('It paid back$0.00')
    await vi.advanceTimersByTimeAsync(REELS_MS + 10)
    await press('auto-stop')
    await vi.advanceTimersByTimeAsync(60_000)
    expect([paidCount(), store.spinning]).toEqual([1, false])
    await press('auto-close')
    expect(w.find('[data-test="auto-start"]').exists()).toBe(true)
  })

  it('ends the run when you walk away', async () => {
    const { w, press } = sitDown('diamond-doubler')
    await press('auto-start')
    w.unmount()
    await vi.advanceTimersByTimeAsync(60_000)
    expect([paidCount(), autoRunning.value]).toEqual([1, false])
  })

  it('keeps the payback to itself until you have guessed, or asked', async () => {
    const { w, press } = sitDown('diamond-doubler')
    await press('auto-25')
    expect(w.text()).toContain('25 spins at $3.00 means betting $75.00.')
    expect(w.text()).not.toContain('keeps')
    await press('auto-reveal')
    expect(w.text()).toContain('On average the machine keeps $3.94 of that.')
    expect(useTrophyStore().answers).toEqual({ 'diamond-doubler': null })
  })
})
