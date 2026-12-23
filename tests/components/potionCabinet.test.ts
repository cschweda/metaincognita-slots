// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { CAT, cauldron, POTION_DEFS, POTION_SYMBOLS, PRIZE_COIN } from '../../app/components/cabinet/potion-party/art'
import PotionPartyCabinet from '../../app/components/cabinet/potion-party/PotionPartyCabinet.vue'
import { drawShop, paintShop } from '../../app/components/cabinet/potion-party/scene'
import { POTION_PARTY } from '../../app/machines/potion-party'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

function setup(boiled?: string[]) {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine('potion-party')
  if (boiled) {
    const rows = boiled.includes('row') ? 4 : 3
    const locked = new Array(rows * 5).fill(null)
    for (const i of [0, 4, 7, 9, 13]) locked[i] = 25
    store.currentState!.videoFeature = { kind: 'potBonus', boiled, rows, locked, tries: boiled.includes('try') ? 4 : 3, coins: 25 } as never
  }
  const wrapper = mount(PotionPartyCabinet)
  const boxes = () => Object.fromEntries(wrapper.findAll('[data-box]').map(b => [b.attributes('data-box'), b.text()]))
  return { store, wrapper, boxes }
}

describe('Potion Party cabinet', () => {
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
    for (const id of Object.keys(POTION_PARTY.symbols)) expect(POTION_SYMBOLS[id], id).toBeTruthy()
    const pots = (['double', 'row', 'try'] as const).map(e => cauldron(e, 5)).join('')
    for (const m of (Object.values(POTION_SYMBOLS).join('') + CAT + PRIZE_COIN + pots).matchAll(/url\(#([\w-]+)\)/g)) {
      expect(POTION_DEFS).toContain(`id="${m[1]}"`)
    }
  })

  it('opens on a picture that would not have won anything', () => {
    const cells = setup().wrapper.findAll('.cr-cell').map(c => c.attributes('aria-label'))
    const reel = (r: number) => cells.slice(r * 3, r * 3 + 3)
    expect(cells).toHaveLength(15)
    for (const s of reel(0)) expect([1, 2].every(r => reel(r).includes(s) || reel(r).includes('Cat Wild')), s).toBe(false)
  })

  it('shows three pots, and says in words that filling them changes nothing', async () => {
    const { wrapper } = setup()
    expect(wrapper.findAll('[data-pot]').map(p => p.text())).toEqual(['Double', 'Extra row', 'Extra try'])
    await wrapper.find('[data-test="how"]').trigger('click')
    expect(wrapper.find('[data-test="how-text"]').text()).toMatch(/1 in 200 chance.*however full the pot looks/)
  })

  it('shows a four-row board, the doubled total and the extra try', () => {
    const { wrapper, boxes } = setup(['double', 'row', 'try'])
    expect(Object.keys(boxes()).sort()).toEqual(['0:0', '1:0', '1:3', '2:1', '3:1'])
    expect(wrapper.find('.names').text()).toContain('125 × 2 = 250')
    expect(wrapper.find('[data-test="tries"]').text()).toContain('4 tries left')
    expect(wrapper.findAll('.is-boiling')).toHaveLength(3)
  })

  it('plays bonuses through the real engine: the last sum shown is what it pays', async () => {
    const { store, wrapper } = setup(['double', 'row'])
    let shown = 0
    for (let i = 0; i < 300 && store.currentState!.videoFeature; i++) {
      shown = Number(/= ([\d,]+)/.exec(wrapper.find('.names').text())![1]!.replace(/,/g, ''))
      store.spinOnce()
      await flushPromises()
      vi.advanceTimersByTime(3000)
      await flushPromises()
    }
    const out = store.lastOutcome!
    expect(store.currentState!.videoFeature).toBeNull()
    if (!out.featureEvents.some(e => e.type === 'pot-coins-locked')) expect(out.totalPayout).toBe(shown)
  })

  it('survives a reload in the middle of a bonus', () => {
    const { store } = setup(['row'])
    const before = JSON.stringify(store.currentState!.videoFeature)
    store.saveToLocalStorage()
    setActivePinia(createPinia())
    const again = useSlotsStore()
    again.loadFromLocalStorage()
    expect(JSON.stringify(again.machineStates['potion-party']!.videoFeature)).toBe(before)
  })

  it('draws the shop with valid numbers', () => {
    const f = fakeContext()
    paintShop(f.c)
    for (let t = 0; t < 60; t += 3.3) drawShop(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
  })
})
