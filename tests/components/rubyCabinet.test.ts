// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { GARGOYLE_HEAD, GARGOYLE_WING, GEM_LOCKED, RUBY_DEFS, RUBY_SYMBOLS } from '../../app/components/cabinet/ruby-of-gargoyle/art'
import RubyCabinet from '../../app/components/cabinet/ruby-of-gargoyle/RubyOfGargoyleCabinet.vue'
import { drawNight, paintCathedral } from '../../app/components/cabinet/ruby-of-gargoyle/scene'
import { RUBY_OF_GARGOYLE } from '../../app/machines/ruby-of-gargoyle'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

function setup(locked?: unknown[]) {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine('ruby-of-gargoyle')
  if (locked) store.currentState!.videoFeature = { kind: 'holdAndSpin', locked, respins: 3, coins: 25 } as never
  const wrapper = mount(RubyCabinet)
  const boxes = () => Object.fromEntries(wrapper.findAll('[data-box]').map(b => [b.attributes('data-box'), b.text()]))
  return { store, wrapper, boxes }
}

describe('Ruby of Gargoyle cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('has art for every symbol, and every gradient it uses is defined', () => {
    for (const id of Object.keys(RUBY_OF_GARGOYLE.symbols)) expect(RUBY_SYMBOLS[id], id).toBeTruthy()
    const all = Object.values(RUBY_SYMBOLS).join('') + GARGOYLE_HEAD + GARGOYLE_WING + GEM_LOCKED.credit + GEM_LOCKED.mult
    for (const m of all.matchAll(/url\(#([\w-]+)\)/g)) expect(RUBY_DEFS).toContain(`id="${m[1]}"`)
  })

  it('opens at rest without a ruby, and explains Eye gems', async () => {
    const { wrapper } = setup()
    expect(wrapper.findAll('.cr-cell').map(c => c.attributes('aria-label'))).not.toContain('Ruby')
    await wrapper.find('[data-test="how"]').trigger('click')
    expect(wrapper.find('[data-test="how-text"]').text()).toMatch(/land 6 Rubies anywhere.*Eye gems multiply/)
  })

  it('adds the multipliers together and shows the sum', () => {
    const locked = new Array(15).fill(null)
    locked[1] = { credits: 100 }
    locked[5] = { mult: 2 }
    locked[9] = { mult: 3 }
    const { wrapper, boxes } = setup(locked)
    expect(boxes()).toEqual({ '0:1': '100', '1:2': '×2', '3:0': '×3' })
    expect(wrapper.text()).toContain('Locked so far: 100 × 5 = 500')
    expect(wrapper.find('[data-box="1:2"]').attributes('aria-label')).toBe('Ruby: multiplies by 2')
  })

  it('plays whole bonuses through the real engine: the last sum shown is what it pays', async () => {
    const locked = new Array(15).fill(null)
    for (let i = 0; i < 6; i++) locked[i * 2] = i === 0 ? { mult: 2 } : { credits: 25 }
    const { store, wrapper, boxes } = setup(locked)
    let shown = 0
    for (let i = 0; i < 200 && store.currentState!.videoFeature; i++) {
      shown = Number(/(?:= |far: )([\d,]+)(?: credits|(?![\d,]| ×))/.exec(wrapper.find('.names').text())![1]!.replace(/,/g, ''))
      store.spinOnce()
      await flushPromises()
      vi.advanceTimersByTime(3000)
      await flushPromises()
      const gems = store.lastOutcome!.grid.flatMap((col, r) => col.flatMap((s, row) => s === 'RU' ? [`${r}:${row}`] : []))
      expect(Object.keys(boxes()).sort()).toEqual(gems.sort())
    }
    const out = store.lastOutcome!
    expect(store.currentState!.videoFeature).toBeNull()
    if (out.featureEvents.some(e => e.type === 'respin-missed')) expect(out.totalPayout).toBe(shown)
  })

  it('draws the cathedral with valid numbers', () => {
    const f = fakeContext()
    paintCathedral(f.c)
    for (let t = 0; t < 60; t += 3.3) drawNight(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
  })
})
