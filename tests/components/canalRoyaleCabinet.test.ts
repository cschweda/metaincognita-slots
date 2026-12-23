// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { CANAL_DEFS, CANAL_SYMBOLS } from '../../app/components/cabinet/canal-royale/art'
import CanalRoyaleCabinet from '../../app/components/cabinet/canal-royale/CanalRoyaleCabinet.vue'
import { drawCanal, paintVenice } from '../../app/components/cabinet/canal-royale/scene'
import { CANAL_ROYALE } from '../../app/machines/canal-royale'
import { useSlotsStore } from '../../app/stores/slots'
import { fakeContext } from '../helpers-canvas'

const ID = 'canal-royale'
// row 0 = line 2 (three lions, 50); center = line 1 (four aces, 40)
const GRID = [['LI', 'AA', 'TT'], ['LI', 'AA', 'KK'], ['LI', 'AA', 'QQ'], ['JJ', 'AA', 'TT'], ['KK', 'QQ', 'JJ']]
const win = (line: number, entryId: string, pay: number) => ({
  line: `line-${line}`, entryId, symbols: GRID.map(col => col[line === 1 ? 1 : 0]!), payCredits: pay, wildCount: 0, progressive: false
})

function setup() {
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine(ID)
  const wrapper = mount(CanalRoyaleCabinet)
  const at = (t: string) => wrapper.find(`[data-test="${t}"]`)
  const land = async (over: object) => {
    store.lastOutcome = { machineId: ID, family: 'video', coins: 25, coinsIn: 25, gameKind: 'normal', grid: GRID, wins: [], totalPayout: 0, featureEvents: [], ...over } as never
    await flushPromises()
  }
  const lit = () => wrapper.findAll('.is-hit').map(c => c.attributes('aria-label'))
  return { store, wrapper, at, land, lit }
}

describe('Canal Royale cabinet', () => {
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
    for (const id of Object.keys(CANAL_ROYALE.symbols)) expect(CANAL_SYMBOLS[id], id).toBeTruthy()
    for (const m of Object.values(CANAL_SYMBOLS).join('').matchAll(/url\(#([\w-]+)\)/g)) expect(CANAL_DEFS).toContain(`id="${m[1]}"`)
  })

  it('signs quote the pay table and follow the number of lines', async () => {
    const { at, wrapper, store } = setup()
    const signs = () => wrapper.findAll('[data-test="sign"]').map(s => s.text())
    expect(signs()).toEqual(['5 Winged Lions 1,000', '5 Masks 400', '3 Gondolas 10 FREE ×2', 'Lines played 25 OF 25'])
    await at('bet-down').trigger('click')
    expect(store.currentBet).toBe(24)
    expect(signs()[3]).toBe('Lines played 24 OF 25')
  })

  it('shows winning lines together, then one at a time with number and pay', async () => {
    const { wrapper, at, land, lit } = setup()
    await land({ wins: [win(1, 'aa4', 40), win(2, 'li3', 50)], totalPayout: 90 })
    expect(at('win-lines').findAll('g')).toHaveLength(2)
    expect(wrapper.text()).toContain('2 winning lines')
    expect(lit()).toHaveLength(7)
    vi.advanceTimersByTime(1300)
    await flushPromises()
    expect(wrapper.text()).toContain('Line 1: 4 Aces pay 40')
    expect(at('win-lines').find('text').text()).toBe('1')
    expect(lit()).toEqual(['Ace', 'Ace', 'Ace', 'Ace'])
    vi.advanceTimersByTime(1300)
    await flushPromises()
    expect(wrapper.text()).toContain('Line 2: 3 Winged Lions pay 50')
    await at('spin').trigger('click')
    expect(at('win-lines').exists()).toBe(false)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('announces free games, counts them down, and locks the bet', async () => {
    const { store, wrapper, at, land } = setup()
    store.machineStates[ID]!.videoFeature = { kind: 'freeSpins', remaining: 10, multiplier: 2, coins: 25 } as never
    await land({ featureEvents: [{ type: 'free-spins-triggered', count: 10, multiplier: 2 }], totalPayout: 2 })
    expect(wrapper.find('.vc-big').text()).toBe('10 FREE GAMES')
    expect(wrapper.find('.is-free').exists()).toBe(true)
    expect(wrapper.text()).toContain('Free games 10 LEFT')
    expect(at('spin').text()).toBe('FREE SPIN')
    expect(at('bet-down').attributes('disabled')).toBeDefined()
  })

  it('How this pays stands matching lions on real lines', async () => {
    const { at, lit, store } = setup()
    await at('how').trigger('click')
    expect(at('how-text').text()).toContain('25 invisible lines')
    expect(lit()).toEqual(Array(5).fill('Winged Lion'))
    expect(store.lastOutcome).toBeNull()
  })

  it('draws Venice with valid numbers and throws confetti on a win', async () => {
    const f = fakeContext()
    paintVenice(f.c)
    for (let t = 0; t < 120; t += 7) drawCanal(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(f.c as never)
    const { wrapper, land } = setup()
    vi.advanceTimersByTime(200)
    const before = f.calls.fillRect!
    await land({ wins: [win(2, 'li3', 50)], totalPayout: 300 })
    vi.advanceTimersByTime(600)
    expect(f.calls.fillRect).toBeGreaterThan(before)
    wrapper.unmount()
  })
})
