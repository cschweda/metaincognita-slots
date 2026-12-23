// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { WHEEL_SYMBOLS } from '../../app/components/cabinet/wonder-wheel/art'
import { drawLights, paintRoom } from '../../app/components/floor/casinoRoom'
import { FLOOR_ART } from '../../app/components/floor/floorArt'
import MachineCard from '../../app/components/floor/MachineCard.vue'
import { FLOOR } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

describe('casino floor', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('every machine has its own art, with every gradient it uses defined', () => {
    expect(Object.keys(FLOOR_ART).sort()).toEqual(FLOOR.map(d => d.id).sort())
    for (const [id, art] of Object.entries(FLOOR_ART)) {
      expect(Boolean(art.scene) !== Boolean(art.backdrop), id).toBe(true)
      for (const src of [art.hero, ...art.sides, ...(art.backdrop ? [art.backdrop] : [])]) {
        if (src.startsWith('/photos/')) {
          expect(existsSync(`public${src}`), id).toBe(true)
          continue
        }
        const svg = decodeURIComponent(src.slice(src.indexOf(',') + 1))
        expect(svg, id).not.toMatch(/undefined|NaN/)
        expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror'), id).toBeNull()
        for (const m of svg.matchAll(/url\(#([\w-]+)\)/g)) expect(svg, id).toContain(`id="${m[1]}"`)
      }
    }
  })

  it('a card shows the facts, and Play walks in', async () => {
    const go = vi.fn()
    vi.stubGlobal('navigateTo', go)
    const def = FLOOR.find(d => d.id === 'thunder-vault')!
    const w = mount(MachineCard, { props: { def } })
    for (const t of ['Thunder Vault', '$0.01/credit', '25 LINES', 'Jackpot', '$50', 'Play']) expect(w.text()).toContain(t)
    expect(w.find('.ms').attributes('aria-hidden')).toBe('true')
    await w.find('button').trigger('click')
    expect(useSlotsStore().currentMachineId).toBe('thunder-vault')
    expect(go).toHaveBeenCalledWith('/game')
    vi.unstubAllGlobals()
  })

  it('only the free-play machine says Free play', () => {
    const says = FLOOR.filter(def => mount(MachineCard, { props: { def } }).find('.mc-play').text() === 'Free play')
    expect(says.map(d => d.id)).toEqual(['temple-of-gold'])
  })

  it('Stock Rush is read at the operator setting its cabinet is turned to', () => {
    const def = FLOOR.find(d => d.id === 'stock-rush')!
    const store = useSlotsStore()
    store.settings.xray = true
    store.selectMachine('stock-rush')
    const shown = () => mount(MachineCard, { props: { def } }).text()
    expect(shown()).toContain('91.5013%')
    store.setOddsLevel(1)
    expect(shown()).toContain('66.0012%')
  })

  it('draws the room with valid numbers', () => {
    const f = fakeContext()
    paintRoom(f.c)
    for (let t = 0; t < 30; t += 1.7) drawLights(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
  })

  it('a blank on Wonder Wheel says what it is', () => {
    expect(WHEEL_SYMBOLS.BL).toContain('NO PRIZE')
  })
})
