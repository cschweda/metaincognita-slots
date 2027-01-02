// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import * as art from '../../app/components/cabinet/high-roller-row/art'
import HighRollerRowCabinet from '../../app/components/cabinet/high-roller-row/HighRollerRowCabinet.vue'
import { drawStrip, paintStrip } from '../../app/components/cabinet/high-roller-row/scene'
import type { VideoFeatureState } from '../../app/engine'
import { HIGH_ROLLER_ROW as H } from '../../app/machines/high-roller-row'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

const TRIP: VideoFeatureState = { kind: 'board', position: 12, rolls: 3, won: 340, coins: 25 }
async function setup(feature?: VideoFeatureState) {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine(H.id)
  if (feature) store.currentState!.videoFeature = structuredClone(feature)
  const w = mount(HighRollerRowCabinet)
  await vi.dynamicImportSettled()
  await flushPromises()
  const play = async () => {
    store.spinOnce()
    await flushPromises()
    vi.advanceTimersByTime(4400) // the reels stop, even after a suspenseful last one
    await flushPromises()
    vi.advanceTimersByTime(3000) // the car arrives
    await flushPromises()
  }
  return { store, w, play }
}
const here = (w: Awaited<ReturnType<typeof setup>>['w']) => w.findAll('.db-space.is-here').map(s => Number(s.attributes('data-space')))

describe('the High Roller Row cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('has art for every symbol and space, and every gradient is defined', () => {
    for (const id of Object.keys(H.symbols)) expect(art.ROLLER_SYMBOLS[id], id).toBeTruthy()
    expect(art.SPACE_ART).toHaveLength(H.boardBonus!.spaces.length)
    const all = JSON.stringify(art) + [1, 2, 3, 4, 5, 6].map(art.dieFace).join('')
    for (const m of all.matchAll(/url\(#([\w-]+)\)/g)) expect(art.ROLLER_DEFS).toContain(`id="${m[1]}"`)
  })

  it('has no board until the dice land', async () => {
    const { w } = await setup()
    expect(w.find('[data-test="dice-board"]').exists()).toBe(false)
    expect(w.findAll('[data-test="sign"]').map(s => s.text())).toEqual(['Penthouse 1,000', 'Vault 500', 'Pyramid 300'])
  })

  it('shows where you are, the rolls left, and what you have collected', async () => {
    const { w } = await setup(TRIP)
    expect(w.findAll('[data-space]')).toHaveLength(20)
    expect(here(w)).toEqual([12])
    expect(w.find('[data-test="tries"]').text()).toContain('3 rolls left')
    expect(w.find('.names').text()).toBe('Collected on this trip: 340')
    expect(w.find('[data-test="spin"]').text()).toBe('ROLL')
  })

  it('drives to the space the engine chose, and keeps the board up at the end', async () => {
    const { store, w, play } = await setup(TRIP)
    for (let i = 0; i < 60 && store.currentState!.videoFeature !== null; i++) {
      await play()
      const roll = store.lastOutcome!.featureEvents.find(e => e.type === 'dice-rolled')
      if (roll?.type !== 'dice-rolled') throw new Error('no roll')
      expect(here(w)).toEqual([roll.to])
      expect(w.find('[data-test="dice"]').attributes('aria-label')).toBe(`Dice: ${roll.dice[0]} and ${roll.dice[1]}`)
    }
    expect(store.currentState!.videoFeature).toBeNull()
    expect(w.find('[data-test="tries"]').exists()).toBe(false)
    expect(w.find('[data-test="message"]').text()).toContain('Trip over')
    await play()
    if (store.currentState!.videoFeature === null) expect(w.find('[data-test="dice-board"]').exists()).toBe(false)
  })

  it('survives a reload in the middle of a trip, and ignores a broken one', async () => {
    const { store } = await setup(TRIP)
    store.saveToLocalStorage()
    const again = () => {
      setActivePinia(createPinia())
      const s = useSlotsStore()
      s.loadFromLocalStorage()
      return s.machineStates[H.id]!.videoFeature
    }
    expect(again()).toEqual(TRIP)
    store.currentState!.videoFeature = { ...TRIP, position: 44 } as VideoFeatureState
    store.saveToLocalStorage()
    expect(again()).toBeNull()
  })

  it('draws the Strip with valid numbers', () => {
    const f = fakeContext()
    paintStrip(f.c)
    for (let t = 0; t < 60; t += 3.3) drawStrip(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
  })
})
