// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import type { Component } from 'vue'
import * as sugar from '../../app/components/cabinet/sugar-town/art'
import { drawCandyland, paintCandyland } from '../../app/components/cabinet/sugar-town/scene'
import SugarTownCabinet from '../../app/components/cabinet/sugar-town/SugarTownCabinet.vue'
import * as yeti from '../../app/components/cabinet/yeti-peak/art'
import { drawPeaks, paintPeaks } from '../../app/components/cabinet/yeti-peak/scene'
import YetiPeakCabinet from '../../app/components/cabinet/yeti-peak/YetiPeakCabinet.vue'
import { symbolArt } from '../../app/components/game/symbols/registry'
import type { VideoFeatureState } from '../../app/engine'
import { SUGAR_TOWN } from '../../app/machines/sugar-town'
import { YETI_PEAK } from '../../app/machines/yeti-peak'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

function setup(id: string, cabinet: Component, feature?: VideoFeatureState) {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine(id)
  if (feature) store.currentState!.videoFeature = feature
  const wrapper = mount(cabinet)
  const play = async () => {
    store.spinOnce()
    await flushPromises()
    vi.advanceTimersByTime(3000)
    await flushPromises()
  }
  return { store, wrapper, play }
}
const BUILD: VideoFeatureState = { kind: 'build', lots: [1, 0, 2, 0, 1, 0, 3, 0, 0, 1, 0, 0, 1, 0, 0], tries: 2, coins: 25 }

describe('the two new cabinets', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('have art for every symbol, and every gradient they use is defined', () => {
    for (const [def, art] of [[SUGAR_TOWN, sugar.SUGAR_SYMBOLS], [YETI_PEAK, yeti.YETI_SYMBOLS]] as const) {
      for (const [id, s] of Object.entries(def.symbols)) {
        expect(art[id], id).toBeTruthy()
        expect(symbolArt(s.icon), s.icon).not.toBeNull()
      }
    }
    const all = (o: object): string => JSON.stringify(o)
    for (const m of all(sugar).matchAll(/url\(#([\w-]+)\)/g)) expect(sugar.SUGAR_DEFS).toContain(`id="${m[1]}"`)
    for (const m of all(yeti).matchAll(/url\(#([\w-]+)\)/g)) expect(yeti.YETI_DEFS).toContain(`id="${m[1]}"`)
  })

  it.each([['sugar-town', SugarTownCabinet, 'Gingerbread Wild'], ['yeti-peak', YetiPeakCabinet, 'Yeti Wild']] as const)('%s opens on a picture that would not have won', (id, cabinet, wild) => {
    const cells = setup(id, cabinet).wrapper.findAll('.cr-cell').map(c => c.attributes('aria-label'))
    const reel = (r: number) => cells.slice(r * 3, r * 3 + 3)
    expect(cells).toHaveLength(15)
    for (const s of reel(0)) expect([1, 2].every(r => reel(r).includes(s) || reel(r).includes(wild)), s).toBe(false)
  })

  it('Sugar Town shows the street, the tries, and signs with the real prizes', () => {
    const { wrapper } = setup('sugar-town', SugarTownCabinet, structuredClone(BUILD))
    expect(wrapper.findAll('[data-lot]').map(l => l.attributes('aria-label')).filter(n => n !== 'Empty lot')).toEqual(['Hut', 'House', 'Hut', 'Castle', 'Hut', 'Hut'])
    expect(wrapper.find('[data-test="tries"]').text()).toContain('2 tries left')
    expect(wrapper.find('.names').text()).toBe('Your street: 4 huts, 1 house and 1 castle')
    expect(wrapper.findAll('[data-test="sign"]').map(s => s.text())).toEqual(['Hut 25 to 75', 'House 100 to 250', 'Castle 500 to 2,500'])
  })

  it('Sugar Town keeps the opened street up, and its prizes add up to the pay', async () => {
    const { store, wrapper, play } = setup('sugar-town', SugarTownCabinet, structuredClone(BUILD))
    for (let i = 0; i < 300 && store.currentState!.videoFeature; i++) await play()
    expect(store.currentState!.videoFeature).toBeNull()
    const prizes = wrapper.findAll('[data-lot] b').map(b => Number(b.text().replace(/,/g, '')))
    expect(prizes.reduce((s, p) => s + p, 0)).toBe(store.lastOutcome!.totalPayout)
    expect(wrapper.find('[data-test="tries"]').exists()).toBe(false)
    await play()
    if (store.currentState!.videoFeature === null) expect(wrapper.find('[data-test="build-board"]').exists()).toBe(false)
  })

  it('Yeti Peak shows a giant on every free game, and counts them down', async () => {
    const { store, wrapper, play } = setup('yeti-peak', YetiPeakCabinet, { kind: 'freeSpins', remaining: 3, multiplier: 1, coins: 25 })
    expect(wrapper.find('[data-test="giant"]').exists()).toBe(false)
    for (const left of [2, 1]) {
      await play()
      const giant = wrapper.find('[data-test="giant"]')
      expect(giant.attributes('data-symbol')).toBe(store.lastOutcome!.grid[2]![1])
      expect(wrapper.text()).toContain(`${left} LEFT`)
    }
  })

  it.each([['sugar-town', BUILD], ['yeti-peak', { kind: 'freeSpins', remaining: 3, multiplier: 1, coins: 25 }]] as const)('%s survives a reload in the middle of a bonus', (id, feature) => {
    const { store } = setup(id, id === 'sugar-town' ? SugarTownCabinet : YetiPeakCabinet, structuredClone(feature) as VideoFeatureState)
    store.saveToLocalStorage()
    setActivePinia(createPinia())
    const again = useSlotsStore()
    again.loadFromLocalStorage()
    expect(again.machineStates[id]!.videoFeature).toEqual(feature)
  })

  it('draws both worlds with valid numbers', () => {
    for (const [paint, draw] of [[paintCandyland, drawCandyland], [paintPeaks, drawPeaks]] as const) {
      const f = fakeContext()
      paint(f.c)
      for (let t = 0; t < 60; t += 3.3) draw(f.c, t)
      expect(f.calls.save).toBe(f.calls.restore)
    }
  })
})
