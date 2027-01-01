// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import WonderWheelCabinet from '../../app/components/cabinet/wonder-wheel/WonderWheelCabinet.vue'
import { WHEEL_DEFS, WHEEL_SYMBOLS } from '../../app/components/cabinet/wonder-wheel/art'
import { drawRides, paintFair } from '../../app/components/cabinet/wonder-wheel/scene'
import { mulberry32 } from '../../app/engine'
import { WONDER_WHEEL } from '../../app/machines/wonder-wheel'
import { useSlotsStore } from '../../app/stores/slots'
import { setLiveRand } from '../../app/utils/liveRand'
import * as sound from '../../app/utils/soundBank'
import { fakeContext } from '../helpers-canvas'

const ID = 'wonder-wheel'
let motionOff = false

function setup(cents = 1_000_000) {
  const store = useSlotsStore()
  store.startSession(cents)
  store.selectMachine(ID)
  const wrapper = mount(WonderWheelCabinet)
  const at = (t: string) => wrapper.find(`[data-test="${t}"]`)
  const arm = async () => {
    store.machineStates[ID]!.wheel = { pending: true }
    await flushPromises()
  }
  const wait = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await flushPromises()
  }
  return { store, wrapper, at, arm, wait }
}

describe('Wonder Wheel cabinet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    setLiveRand(mulberry32(2026))
    motionOff = false
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockImplementation(q => ({
      matches: motionOff, media: q, addEventListener: () => {}, removeEventListener: () => {}
    }) as unknown as MediaQueryList)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('has art for every symbol, and every gradient it uses is defined', () => {
    for (const id of Object.keys(WONDER_WHEEL.symbols)) expect(WHEEL_SYMBOLS[id], id).toBeTruthy()
    for (const m of Object.values(WHEEL_SYMBOLS).join('').matchAll(/url\(#([\w-]+)\)/g)) expect(WHEEL_DEFS).toContain(`id="${m[1]}"`)
  })

  it('signs follow the bet and say when the wheel is off', async () => {
    const { at, wrapper } = setup()
    const signs = () => wrapper.findAll('[data-test="sign"]').map(s => s.text())
    expect(signs()).toEqual(['Wheel top prize 2,500', '3 Sevens 1,500', 'The wheel is ON'])
    await at('bet-down').trigger('click')
    expect(at('bet').text()).toBe('2')
    expect(signs()).toEqual(['Wheel top prize 2,500', '3 Sevens 1,000', 'Needs 3 coins OFF'])
    expect(at('payline').exists()).toBe(true)
    expect(at('truth').text()).toContain('1 in 582')
  })

  it('waits for the reels before offering the wheel, and locks the bet', async () => {
    const { store, wrapper, at, wait } = setup()
    store.spinning = true
    store.machineStates[ID]!.wheel = { pending: true }
    await flushPromises()
    expect(wrapper.find('.is-spotlit').exists()).toBe(false)
    await wait(1700)
    expect(store.spinning).toBe(false)
    expect(wrapper.find('.is-spotlit').exists()).toBe(true)
    expect(at('spin').text()).toBe('SPIN THE WHEEL')
    expect(at('bet').text()).toBe('FREE')
    expect(at('bet-down').attributes('disabled')).toBeDefined()
  })

  it('stops on the wedge the engine drew, keeps it secret until then, and plays its fanfare', async () => {
    const reveal = vi.spyOn(sound.voiceFor('wheel'), 'reveal')
    const { store, wrapper, at, arm, wait } = setup()
    await arm()
    const before = store.shownBankrollCents
    await at('spin').trigger('click')
    const won = store.lastOutcome!.featureEvents.find(e => e.type === 'wheel-landed') as { wedgeIndex: number, credits: number }
    expect(Number(at('wheel-rotor').attributes('data-rotation')) % 360).toBeCloseTo(360 - (won.wedgeIndex * 15 + 7.5), 6)
    await wait(4000)
    expect(store.spinning).toBe(true)
    expect(at('paid').text()).toBe('…')
    expect(wrapper.find('.is-landed').exists()).toBe(false)
    expect(store.shownBankrollCents).toBe(before)
    expect(reveal).not.toHaveBeenCalled()
    await wait(300)
    expect(store.spinning).toBe(false)
    expect(reveal).toHaveBeenCalledOnce()
    expect(at('paid').text()).toBe(String(won.credits))
    expect(at('message').text()).toBe(`The wheel pays ${won.credits}. That turn was free.`)
    expect(wrapper.find('.is-landed').text()).toContain(String(won.credits))
    expect(wrapper.find('.is-spotlit').exists()).toBe(true)
    await wait(3300)
    expect(wrapper.find('.is-spotlit').exists()).toBe(false)
  })

  it('snaps straight to the wedge with reduced motion', async () => {
    motionOff = true
    const { store, at, arm } = setup()
    await arm()
    await at('spin').trigger('click')
    await vi.waitFor(() => expect(store.spinning).toBe(false))
    await flushPromises()
    expect(at('message').text()).toContain('The wheel pays')
  })

  it('says so when WHEEL lands on a bet that cannot turn it', async () => {
    const { store, at } = setup()
    store.setBet(1)
    store.lastOutcome = {
      machineId: ID, coinsIn: 1, totalPayout: 0, wins: [], featureEvents: [{ type: 'wheel-wasted' }],
      grid: [['BL', 'B1', 'BL'], ['BL', 'B1', 'BL'], ['BL', 'WH', 'BL']]
    } as never
    await flushPromises()
    expect(at('message').text()).toBe('WHEEL landed, but only a 3-coin bet turns it. No win. You\'re down 1.')
  })

  it('How this pays never spins or costs anything', async () => {
    const { store, wrapper, at, wait } = setup()
    const before = store.bankrollCents
    await at('how').trigger('click')
    expect(wrapper.findAll('.is-hit').map(c => c.attributes('aria-label'))).toEqual(Array(3).fill('Neon Seven'))
    await wait(1600)
    expect(wrapper.findAll('.is-hit').map(c => c.attributes('aria-label'))).toEqual(['WHEEL'])
    await wait(6000)
    expect(at('how-text').exists()).toBe(false)
    expect(store.bankrollCents).toBe(before)
    expect(store.lastOutcome).toBeNull()
  })

  it('leaving mid-turn frees the session and stops every timer', async () => {
    const { store, wrapper, at, arm } = setup()
    await arm()
    await at('spin').trigger('click')
    wrapper.unmount()
    expect(store.spinning).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('draws the fair with valid numbers and animates a win', async () => {
    const f = fakeContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(f.c as never)
    paintFair(f.c)
    for (let t = 0; t < 40; t += 3) drawRides(f.c, t)
    expect(f.calls.save).toBe(f.calls.restore)
    const { wrapper, at, arm, wait } = setup()
    await wait(500)
    const rotor = () => at('wheel-rotor').attributes('transform')
    const idle = rotor()
    await arm()
    await at('spin').trigger('click')
    await wait(1000)
    expect(rotor()).not.toBe(idle)
    await wait(3400)
    expect(wrapper.find('.ww-big').exists()).toBe(true)
    const stopped = rotor()
    await wait(1000)
    expect(rotor()).toBe(stopped) // no drift off the winning wedge
    wrapper.unmount()
  })
})
