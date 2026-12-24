// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import * as art from '../../app/components/cabinet/thunderhoof/art'
import { boltAt, drawPrairie, paintPrairie } from '../../app/components/cabinet/thunderhoof/scene'
import ThunderhoofCabinet from '../../app/components/cabinet/thunderhoof/ThunderhoofCabinet.vue'
import type { VideoFeatureState } from '../../app/engine'
import { THUNDERHOOF as T } from '../../app/machines/thunderhoof'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

const GAMES: VideoFeatureState = { kind: 'freeSpins', remaining: 200, multiplier: 1, coins: 40 }
function setup(feature?: VideoFeatureState) {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine(T.id)
  if (feature) store.currentState!.videoFeature = structuredClone(feature)
  const w = mount(ThunderhoofCabinet)
  const play = async () => {
    store.spinOnce()
    await flushPromises()
    vi.advanceTimersByTime(3000)
    await flushPromises()
  }
  return { store, w, play }
}

describe('the Thunderhoof cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('has art for every symbol, and every gradient is defined', () => {
    for (const id of Object.keys(T.symbols)) expect(art.HERD_SYMBOLS[id], id).toBeTruthy()
    for (const m of JSON.stringify(art).matchAll(/url\(#([\w-]+)\)/g)) expect(art.HERD_DEFS).toContain(`id="${m[1]}"`)
  })

  it('opens on four rows that would not have won, with signs that are true', () => {
    const { w } = setup()
    const cells = w.findAll('.cr-cell').map(c => c.attributes('aria-label'))
    expect(cells).toHaveLength(20)
    const reel = (r: number) => cells.slice(r * 4, r * 4 + 4)
    for (const s of reel(0)) expect([1, 2].every(r => reel(r).includes(s) || reel(r).includes('Sunset Wild')), s).toBe(false)
    expect(w.findAll('[data-test="sign"]').map(s => s.text())).toEqual(['5 Bison, each way 70', '3 Horseshoes 8 FREE', 'Free game wilds UP TO ×27', 'Ways to win 1,024'])
  })

  it('shows all 20 boxes the engine dealt, multiplier wilds included', async () => {
    const { store, w, play } = setup(GAMES)
    let wilds = 0
    for (let i = 0; i < 60; i++) {
      await play()
      const shown = w.findAll('.cr-cell').map(c => c.attributes('aria-label'))
      expect(shown).toEqual(store.lastOutcome!.grid.flat().map(s => T.symbols[s]!.label))
      wilds += shown.filter(s => /×[23]$/.test(s!)).length
    }
    expect(wilds).toBeGreaterThan(5)
  })

  it('draws the prairie with valid numbers, and lightning never strobes', () => {
    const f = fakeContext()
    paintPrairie(f.c)
    for (let t = 0; t < 60; t += 0.7) drawPrairie(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
    let strikes = 0
    for (let t = 0.05, was = false; t < 70; t += 0.05) {
      const now = boltAt(t) !== null
      if (now && !was) strikes++
      was = now
    }
    expect(strikes).toBeLessThanOrEqual(11) // about one every seven seconds
  })
})
