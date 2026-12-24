// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { existsSync, readFileSync } from 'node:fs'
import { BALLY_DEFS, BALLY_SYMBOLS } from '../../app/components/cabinet/bally/art'
import BallyCabinet from '../../app/components/cabinet/bally/BallyCabinet.vue'
import { BALLY_THEMES } from '../../app/components/cabinet/bally/theme'
import { cabinetFor } from '../../app/components/cabinet/registry'
import { mulberry32 } from '../../app/engine'
import { BIG_LULU } from '../../app/machines/big-lulu'
import { SERIES_E_3LINE } from '../../app/machines/series-e-3line'
import { SERIES_E_MULTIPLIER } from '../../app/machines/series-e-multiplier'
import { useSlotsStore } from '../../app/stores/slots'
import { howItPays } from '../../app/utils/howItPays'
import { setLiveRand } from '../../app/utils/liveRand'

const ALL = [SERIES_E_3LINE, SERIES_E_MULTIPLIER, BIG_LULU]
function setup(id: string, cents = 1_000_000) {
  const store = useSlotsStore()
  store.startSession(cents)
  store.selectMachine(id)
  const w = mount(BallyCabinet)
  const at = (t: string) => w.find(`[data-test="${t}"]`)
  const wait = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await flushPromises()
  }
  return { store, w, at, wait }
}

describe('the vintage Bally cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    setLiveRand(mulberry32(7))
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockImplementation(q => ({
      matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {}
    }) as unknown as MediaQueryList)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('has a cabinet, art and photographs for every vintage machine', () => {
    const credits = readFileSync('public/photos/CREDITS.md', 'utf8')
    for (const d of ALL) {
      expect(cabinetFor(d.id), d.id).not.toBeNull()
      for (const id of Object.keys(d.symbols)) expect(BALLY_SYMBOLS[id], id).toBeTruthy()
      for (const p of BALLY_THEMES[d.id]!.prints) {
        expect(existsSync(`public/photos/vegas-${p.src}.webp`), p.src).toBe(true)
        expect(credits).toContain(`vegas-${p.src}.webp`)
      }
      expect(BALLY_THEMES[d.id]!.demo).toHaveLength(howItPays(d)!.paths.length)
    }
    for (const m of Object.values(BALLY_SYMBOLS).join('').matchAll(/url\(#([\w-]+)\)/g)) expect(BALLY_DEFS).toContain(`id="${m[1]}"`)
  })

  it('the handle spins, bets once, and waits for the reels', async () => {
    const { store, at, wait } = setup(SERIES_E_3LINE.id)
    const before = store.shownCreditBalance
    await at('handle').trigger('click')
    expect(store.spinning).toBe(true)
    expect(at('handle').classes()).toContain('is-pulled')
    expect(at('handle').attributes('disabled')).toBeDefined()
    await at('handle').trigger('click')
    expect(at('paid').text()).toBe('…')
    await wait(2500)
    expect(store.spinning).toBe(false)
    expect(store.shownCreditBalance).toBe(before - 3 + store.lastOutcome!.totalPayout)
    expect(at('handle').classes()).not.toContain('is-pulled')
  })

  it('lights a line for each coin, and drops what it paid into the tray', async () => {
    const { store, w, at, wait } = setup(SERIES_E_3LINE.id)
    const lit = () => w.findAll('[data-test="payline"].is-lit').length
    expect(lit()).toBe(3)
    await at('bet-down').trigger('click')
    expect(lit()).toBe(2)
    let paid = 0
    for (let i = 0; i < 40 && paid === 0; i++) {
      await at('spin').trigger('click')
      expect(w.findAll('[data-test="tray-coin"]')).toHaveLength(0)
      await wait(2500)
      paid = store.lastOutcome!.totalPayout
      expect(w.findAll('[data-test="tray-coin"]')).toHaveLength(Math.min(30, paid))
    }
    expect(paid).toBeGreaterThan(0)
  })

  it('keeps a jackpot reset off the meter until the reels stop', async () => {
    const { store, at, wait } = setup(SERIES_E_MULTIPLIER.id)
    const meter = () => at('meter-single').find('.sr-only').text()
    store.machineStates[SERIES_E_MULTIPLIER.id]!.progressive = { kind: 'single', value: 7777, coins: 0 }
    await flushPromises()
    expect(meter()).toBe('7,777')
    await at('spin').trigger('click')
    store.machineStates[SERIES_E_MULTIPLIER.id]!.progressive = { kind: 'single', value: 6000, coins: 0 }
    await flushPromises()
    expect(meter()).toBe('7,777')
    await wait(2500)
    expect(meter()).toBe('6,000')
  })

  it('says when the jackpot is off, and states the true odds', async () => {
    const { at } = setup(SERIES_E_MULTIPLIER.id)
    expect(at('meter-single').text()).toContain('jackpot is on')
    await at('bet-down').trigger('click')
    expect(at('meter-single').text()).toContain('needs 3 coins')
    expect(at('truth').text()).toContain('1 in 24,414')
    await at('how').trigger('click')
    expect(at('how-text').text()).toContain('only with 3 coins')
  })

  it('the giant: eight reels, ten dollars a pull, and the true odds of the million', async () => {
    const { store, w, at, wait } = setup(BIG_LULU.id)
    expect(w.find('.by').classes()).toContain('is-giant')
    expect(w.findAll('.by-reel')).toHaveLength(8)
    expect(at('million').find('.sr-only').text()).toBe('1,000,000')
    expect(at('meters').text()).toContain('1 in 25,600,000,000')
    expect(at('meters').text()).toContain('about 811 years')
    expect(at('truth').text()).toContain('8 Lulus on a line')
    const before = store.shownBankrollCents
    await at('handle').trigger('click')
    expect(store.shownBankrollCents).toBe(before - 1000)
    await wait(3500)
    expect(store.spinning).toBe(false)
    await at('how').trigger('click')
    expect(at('how-text').text()).toContain('Lulus on all 8 reels')
  })
})
