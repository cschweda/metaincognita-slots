// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { STORM_KING, VAULT_DEFS, VAULT_DOOR, VAULT_SYMBOLS, VAULT_WHEEL } from '../../app/components/cabinet/thunder-vault/art'
import { drawStorm, paintBank } from '../../app/components/cabinet/thunder-vault/scene'
import ThunderVaultCabinet from '../../app/components/cabinet/thunder-vault/ThunderVaultCabinet.vue'
import { THUNDER_VAULT } from '../../app/machines/thunder-vault'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

const ID = 'thunder-vault'
const EMPTY = () => new Array(15).fill(null)
const outcome = (over: object) => ({
  machineId: ID, family: 'video', coins: 25, coinsIn: 0, gameKind: 'respin', stops: [], wins: [], totalPayout: 0,
  grid: Array.from({ length: 5 }, () => ['EM', 'EM', 'EM']), progressiveEvents: [], featureEvents: [], trace: { draws: [] }, ...over
}) as never

function setup(locked?: unknown[], respins = 3) {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine(ID)
  if (locked) store.currentState!.videoFeature = { kind: 'holdAndSpin', locked, respins, coins: 25 } as never
  const wrapper = mount(ThunderVaultCabinet)
  const at = (t: string) => wrapper.find(`[data-test="${t}"]`)
  const boxes = () => Object.fromEntries(wrapper.findAll('[data-box]').map(b => [b.attributes('data-box'), b.text()]))
  return { store, wrapper, at, boxes }
}

describe('Thunder Vault cabinet', () => {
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
    for (const id of Object.keys(THUNDER_VAULT.symbols)) expect(VAULT_SYMBOLS[id], id).toBeTruthy()
    const all = Object.values(VAULT_SYMBOLS).join('') + STORM_KING + VAULT_DOOR + VAULT_WHEEL
    for (const m of all.matchAll(/url\(#([\w-]+)\)/g)) expect(VAULT_DEFS).toContain(`id="${m[1]}"`)
  })

  it('opens at rest without a single orb', () => {
    const { wrapper } = setup()
    const cells = wrapper.findAll('.cr-cell').map(c => c.attributes('aria-label'))
    expect(cells).toHaveLength(15)
    expect(cells).not.toContain('Storm Orb')
  })

  it('signs quote the real prizes', () => {
    const { wrapper } = setup()
    expect(wrapper.findAll('[data-test="sign"]').map(s => s.text())).toEqual(['Grand 5,000', 'Major 2,500', 'Minor 625', 'Mini 300'])
  })

  it('puts each locked orb in the box it landed in: down each reel, not across', () => {
    const locked = EMPTY()
    locked[1] = { credits: 25 } // reel 1, middle
    locked[3] = { credits: 50 } // reel 2, top
    locked[14] = { credits: 300, label: 'mini' } // reel 5, bottom
    const { wrapper, boxes, at } = setup(locked)
    expect(boxes()).toEqual({ '0:1': '25', '1:0': '50', '4:2': 'mini300' })
    const style = wrapper.find('[data-box="4:2"]').attributes('style')
    expect(style).toMatch(/grid-column: 5/)
    expect(style).toMatch(/grid-row: 3/)
    expect(at('tries').text()).toBe('3 tries left')
    expect(wrapper.text()).toContain('Locked so far: 375 credits')
    expect(at('spin').text()).toBe('RESPIN')
  })

  it('hides a new orb, and the end of the bonus, until the reels stop', async () => {
    const locked = EMPTY()
    locked[0] = { credits: 25 }
    const { store, boxes, at, wrapper } = setup(locked, 1)
    store.spinning = true
    store.currentState!.videoFeature = null
    store.lastOutcome = outcome({
      featureEvents: [{ type: 'orbs-locked', cells: [4], credits: [625] }, { type: 'hold-and-spin-ended', totalCredits: 650, filled: false }],
      wins: [{ line: 'hold-and-spin', entryId: 'hold-and-spin', symbols: [], payCredits: 650, wildCount: 0, progressive: false }], totalPayout: 650
    })
    await flushPromises()
    expect(boxes()).toEqual({ '0:0': '25' })
    expect(at('tries').text()).toBe('1 try left')
    expect(wrapper.text()).not.toContain('650')
    store.revealDone()
    await flushPromises()
    expect(boxes()).toEqual({ '0:0': '25', '1:1': 'minor625' })
    expect(at('tries').exists()).toBe(false)
    expect(at('message').text()).toBe('No tries left. The bonus paid 650.')
    // the next paid spin clears the board
    store.spinning = true
    store.lastOutcome = outcome({ gameKind: 'base', coinsIn: 25 })
    await flushPromises()
    expect(at('orb-board').exists()).toBe(false)
  })

  it('does not reveal a Grand hit through the meter while the reels turn', async () => {
    const { store, wrapper } = setup()
    const grand = () => wrapper.find('[data-test="sign"]').text()
    store.spinning = true
    ;(store.currentState!.progressive as { value: number }).value = 7000
    store.lastOutcome = outcome({ gameKind: 'base', coinsIn: 25 })
    await flushPromises()
    expect(grand()).toBe('Grand 5,000')
    store.revealDone()
    await flushPromises()
    expect(grand()).toBe('Grand 7,000')
  })

  it('explains each step in plain words', async () => {
    const { store, at, wrapper } = setup()
    const say = async (over: object) => {
      store.lastOutcome = outcome(over)
      await flushPromises()
      return at('message').text()
    }
    expect(await say({ gameKind: 'base', coinsIn: 25, featureEvents: [{ type: 'orbs-locked', cells: [0, 1, 2, 3, 4, 5], credits: [25, 25, 25, 25, 25, 25] }] }))
      .toBe('6 Storm Orbs locked! You get 3 free tries to land more.')
    expect(wrapper.find('.vc-big').text()).toBe('LOCKED!')
    expect(await say({ featureEvents: [{ type: 'orbs-locked', cells: [6], credits: [25] }, { type: 'respins-reset', respins: 3 }] })).toBe('1 new Storm Orb. Back to 3 tries.')
    expect(await say({ featureEvents: [{ type: 'respin-missed', remaining: 1 }] })).toBe('Nothing new. 1 try left.')
    expect(await say({ featureEvents: [{ type: 'hold-and-spin-ended', totalCredits: 900, filled: true }], totalPayout: 5900 }))
      .toBe('All 15 boxes filled! With the Grand, the bonus paid 5,900.')
    expect(wrapper.find('.vc-big').text()).toBe('GRAND!')
  })

  it('plays a whole bonus through the real engine: the board always matches it', async () => {
    const locked = EMPTY()
    for (let i = 0; i < 6; i++) locked[i * 2] = { credits: 25 }
    const { store, boxes } = setup(locked)
    for (let i = 0; i < 200 && store.currentState!.videoFeature; i++) {
      const before = boxes()
      store.spinOnce()
      await flushPromises()
      if (store.spinning) expect(boxes()).toEqual(before)
      vi.advanceTimersByTime(3000)
      await flushPromises()
      const orbs = store.lastOutcome!.grid.flatMap((col, r) => col.flatMap((s, row) => s === 'OR' ? [`${r}:${row}`] : []))
      expect(Object.keys(boxes()).sort()).toEqual(orbs.sort())
    }
    expect(store.currentState!.videoFeature).toBeNull()
  })

  it('draws the storm with valid numbers, and strikes far below 3 flashes a second', () => {
    const f = fakeContext()
    paintBank(f.c)
    for (let t = 0; t < 60; t += 0.7) drawStorm(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
    const lit = Array.from({ length: 600 }, (_, i) => {
      const g = fakeContext()
      drawStorm(g.c, i / 20)
      return (g.calls.createRadialGradient ?? 0) > 0
    })
    const strikes = lit.filter((on, i) => on && !lit[i - 1]).length
    expect(strikes / 30).toBeLessThan(1)
  })
})
