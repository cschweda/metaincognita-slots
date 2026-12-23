// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import * as art from '../../app/components/cabinet/classic/art'
import * as scenes from '../../app/components/cabinet/classic/scenes'
import StepperCabinet from '../../app/components/cabinet/classic/StepperCabinet.vue'
import StockRushCabinet from '../../app/components/cabinet/classic/StockRushCabinet.vue'
import { CLASSIC_THEMES } from '../../app/components/cabinet/classic/theme'
import { cabinetFor } from '../../app/components/cabinet/registry'
import { usePachisloPress } from '../../app/composables/usePachisloPress'
import { mulberry32 } from '../../app/engine'
import { bestStepperAward } from '../../app/engine/awards'
import { FLOOR } from '../../app/machines'
import { DIAMOND_DOUBLER } from '../../app/machines/diamond-doubler'
import { SEVENS_ABLAZE } from '../../app/machines/sevens-ablaze'
import { STOCK_RUSH } from '../../app/machines/stock-rush'
import { useSlotsStore } from '../../app/stores/slots'
import { howItPays } from '../../app/utils/howItPays'
import { setLiveRand } from '../../app/utils/liveRand'
import { fakeContext } from '../helpers-canvas'

function setup(id: string, component: typeof StepperCabinet | typeof StockRushCabinet) {
  const store = useSlotsStore()
  store.startSession(1_000_000)
  store.selectMachine(id)
  const w = mount(component)
  const at = (t: string) => w.find(`[data-test="${t}"]`)
  const wait = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await flushPromises()
  }
  return { store, w, at, wait }
}

describe('the three classics', () => {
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
    usePachisloPress().cancelPress()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('every machine on the floor has a cabinet of its own now', () => {
    for (const m of FLOOR) expect(cabinetFor(m.id), m.id).not.toBeNull()
  })

  it('has art for every symbol, defined gradients, and an example per path', () => {
    for (const d of [DIAMOND_DOUBLER, SEVENS_ABLAZE, STOCK_RUSH]) {
      const theme = CLASSIC_THEMES[d.id]!
      for (const id of Object.keys(d.symbols)) {
        expect(theme.symbols[id], `${d.id} ${id}`).toBeTruthy()
        for (const m of theme.symbols[id]!.matchAll(/url\(#([\w-]+)\)/g)) expect(art.CLASSIC_DEFS).toContain(`id="${m[1]}"`)
      }
      expect(theme.demo).toHaveLength(howItPays(d)!.paths.length)
      for (const s of theme.demo.flat()) expect(d.symbols[s], s).toBeDefined()
    }
  })

  it('every example really pays', () => {
    for (const d of [DIAMOND_DOUBLER, SEVENS_ABLAZE]) {
      for (const line of CLASSIC_THEMES[d.id]!.demo) expect(bestStepperAward(line, d), line.join()).not.toBeNull()
    }
  })

  it('draws every room with valid numbers', () => {
    const f = fakeContext()
    for (const paint of [scenes.paintDiamonds, scenes.paintBlaze, scenes.paintParlor]) paint(f.c)
    for (let t = 0; t < 20; t += 1.7) for (const draw of [scenes.drawDiamonds, scenes.drawBlaze, scenes.drawParlor]) draw(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
  })

  it('a stepper bets once, hides the pay until the reels land, and tells the truth about its stops', async () => {
    const { store, at, wait } = setup(DIAMOND_DOUBLER.id, StepperCabinet)
    expect(at('truth').text()).toContain('shows 22 stops')
    expect(at('truth').text()).toContain('72 hidden')
    expect(at('truth').text()).toContain('1 in 31,104')
    expect(at('top-award').text()).toContain('3,000')
    const before = store.shownCreditBalance
    await at('spin').trigger('click')
    expect(at('paid').text()).toBe('…')
    await wait(2500)
    expect(store.shownCreditBalance).toBe(before - 3 + store.lastOutcome!.totalPayout)
  })

  it('the Sevens jackpot needs both coins and says so', async () => {
    const { store, at, w } = setup(SEVENS_ABLAZE.id, StepperCabinet)
    expect(at('jackpot').text()).toContain('on with 2 coins')
    store.setBet(1)
    await w.vm.$nextTick()
    expect(at('jackpot').text()).toContain('needs 2 coins')
    expect(at('jackpot').classes()).not.toContain('is-lit')
  })

  it('Stock Rush waits for all three buttons, then rests where the engine stopped it', async () => {
    const { store, at, w } = setup(STOCK_RUSH.id, StockRushCabinet)
    expect(at('stop-1').attributes('disabled')).toBeDefined()
    await at('spin').trigger('click')
    expect(store.lastOutcome).toBeNull()
    expect(at('paid').text()).toBe('…')
    await at('stop-1').trigger('click')
    await at('stop-2').trigger('click')
    expect(store.lastOutcome).toBeNull()
    await at('stop-3').trigger('click')
    const out = store.lastOutcome!
    expect(out).not.toBeNull()
    w.findAll('.st-strip').forEach((strip, r) => {
      const stand = -Number(/translateY\((-?[\d.]+)px\)/.exec(strip.attributes('style')!)![1]) / 112
      expect(stand % 21).toBe(out.stops[r])
      const cells = strip.findAll('img').slice(stand, stand + 3)
      expect(cells).toHaveLength(3)
      const grid = out.grid[r]!
      cells.forEach((img, row) => {
        const same = cells.findIndex((_, i) => grid[i] === grid[row])
        expect(img.attributes('src')).toBe(cells[same]!.attributes('src'))
      })
      expect(STOCK_RUSH.strips[r]!.concat(STOCK_RUSH.strips[r]!).slice(out.stops[r]!, out.stops[r]! + 3)).toEqual(grid)
    })
  })

  it('stops the reels for you, and plays from the keyboard', async () => {
    const { store, at } = setup(STOCK_RUSH.id, StockRushCabinet)
    await at('spin').trigger('click')
    await at('press-for-me').trigger('click')
    const first = store.lastOutcome
    expect(first).not.toBeNull()
    for (let i = 0; i < 4; i++) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', cancelable: true }))
    expect(store.lastOutcome).not.toBe(first)
  })
})
