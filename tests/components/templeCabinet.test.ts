// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { IDOL, TEMPLE_DEFS, TEMPLE_SYMBOLS } from '../../app/components/cabinet/temple-of-gold/art'
import { drawJungle, paintJungle } from '../../app/components/cabinet/temple-of-gold/scene'
import TempleCabinet from '../../app/components/cabinet/temple-of-gold/TempleOfGoldCabinet.vue'
import CascadeTrace from '../../app/components/game/CascadeTrace.vue'
import { artUri } from '../../app/components/cabinet/svg'
import * as cascade from '../../app/engine/cascade'
import { TEMPLE_OF_GOLD } from '../../app/machines/temple-of-gold'
import { useSlotsStore } from '../../app/stores/slots'
import { settleTiles } from '../../app/utils/fallingTiles'
import { fakeContext } from '../helpers-canvas'

const srcOf = (sym: string): string => artUri(TEMPLE_DEFS, TEMPLE_SYMBOLS[sym]!)

describe('Temple of Gold cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })
  const open = () => {
    const store = useSlotsStore()
    store.selectMachine('temple-of-gold')
    return { store, w: mount(TempleCabinet) }
  }

  it('has art for every symbol, and every gradient it uses is defined', () => {
    for (const id of Object.keys(TEMPLE_OF_GOLD.symbols)) expect(TEMPLE_SYMBOLS[id], id).toBeTruthy()
    for (const m of (Object.values(TEMPLE_SYMBOLS).join('') + IDOL).matchAll(/url\(#([\w-]+)\)/g)) expect(TEMPLE_DEFS).toContain(`id="${m[1]}"`)
  })

  it('keeps the result back until the last piece lands, then tells it straight', async () => {
    const { store, w } = open()
    const trace = mount(CascadeTrace)
    const before = store.bankrollCents
    const spy = vi.spyOn(cascade, 'spinCascade')
    const paidBack = (): string => /Paid back\$([\d,]+\.\d\d)/.exec(w.find('[data-test="ledger"]').text())![1]!
    let back = 0
    for (let i = 0; i < 25; i++) {
      const was = paidBack()
      await w.find('[data-test="spin"]').trigger('click')
      await vi.advanceTimersByTimeAsync(400) // the outcome exists; pieces are still falling
      expect(paidBack()).toBe(was)
      expect(w.find('[data-test="trick"]').text()).toBe('The verdict comes when the last piece lands.')
      await vi.advanceTimersByTimeAsync(20_000)
      const out = spy.mock.results.at(-1)!.value as ReturnType<typeof cascade.spinCascade>
      back += out.totalPayout
      expect(paidBack()).toBe((back / 100).toLocaleString('en-US', { minimumFractionDigits: 2 }))
      expect(w.findAll('[data-test="tile"] img').map(t => t.attributes('src')).sort())
        .toEqual(out.grid.flat().map(s => srcOf(s)).sort())
      expect(trace.findAll('p').length).toBe(Math.max(1, out.wins.length))
    }
    expect(store.bankrollCents).toBe(before)
    expect(w.text()).not.toContain('engineered')
  })

  it('How this pays lights eight scattered treasures and never spins', async () => {
    const { w } = open()
    await w.find('[data-test="how"]').trigger('click')
    expect(w.findAll('.tp-tile.is-win')).toHaveLength(TEMPLE_OF_GOLD.minMatch)
    expect(w.find('[data-test="trick"]').text()).toMatch(/8 or more of one treasure anywhere pays.*up to ×8.*6 Golden Idols/)
    expect(w.find('[data-test="ledger"]').text()).toContain('Spins0')
    await w.find('[data-test="spin"]').trigger('click')
    await flushPromises()
    expect(w.find('[data-test="how"]').text()).toBe('How this pays')
  })

  it('survivors keep their identity and slide down; winners are replaced', () => {
    const a = settleTiles([], [['A', 'B', 'A', 'C'], ['C', 'C', 'B', 'B']], new Set())
    const b = settleTiles(a, [['D', 'D', 'B', 'C'], ['C', 'C', 'B', 'B']], new Set(['A']))
    const at = (ts: typeof a, col: number, row: number) => ts.find(t => t.col === col && t.row === row)!
    expect(at(b, 0, 2).id).toBe(at(a, 0, 1).id)
    expect(at(b, 0, 3).id).toBe(at(a, 0, 3).id)
    expect(a.map(t => t.id)).not.toContain(at(b, 0, 0).id)
    expect(b.filter(t => t.col === 1).map(t => t.id)).toEqual(a.filter(t => t.col === 1).map(t => t.id))
    expect(new Set(b.map(t => t.id)).size).toBe(8)
  })

  it('draws the jungle with valid numbers', () => {
    const f = fakeContext()
    paintJungle(f.c)
    for (let t = 0; t < 60; t += 3.3) drawJungle(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
  })
})
