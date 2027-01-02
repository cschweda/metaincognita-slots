// @vitest-environment happy-dom
import { mulberry32 } from '../../app/engine'
import { setLiveRand } from '../../app/utils/liveRand'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DragonsHoardCabinet from '../../app/components/cabinet/dragons-hoard/DragonsHoardCabinet.vue'
import { dragonHeadAt, drawDragonBody } from '../../app/components/cabinet/dragons-hoard/dragon'
import { paintScene } from '../../app/components/cabinet/dragons-hoard/scene'
import { useSlotsStore } from '../../app/stores/slots'
import { Particles } from '../../app/utils/particles'
import { fakeContext } from '../helpers-canvas'

// wins here are made up after the spin, so the last reel never waits for them
vi.mock('../../app/engine/lastReel', () => ({ lastReelOdds: () => null }))

describe('Dragon\'s Hoard drawing', () => {
  it('paints the same valley every visit, with only valid numbers', () => {
    const a = fakeContext()
    const b = fakeContext()
    paintScene(a.c)
    paintScene(b.c)
    expect(a.args.arc).toEqual(b.args.arc)
    expect(a.calls.fill).toBeGreaterThan(200)
  })

  it('draws a balanced dragon whose head never covers the first reel', () => {
    for (let t = 0; t < 60; t += 0.7) {
      const f = fakeContext()
      drawDragonBody(f.c, t)
      expect(f.calls.save).toBe(f.calls.restore)
      expect(dragonHeadAt(t)[0]).toBeLessThan(110)
    }
  })

  it('draws every kind of particle and leaves the context clean', () => {
    const f = fakeContext()
    const p = new Particles()
    p.coins(0, 0, 10, 5)
    p.fire(0, 0, -1)
    p.ember(0, 0)
    p.draw(f.c, 1)
    expect(f.calls.ellipse).toBe(5 * 3 + 2)
    expect(f.c.globalAlpha).toBe(1)
    expect(f.c.globalCompositeOperation).toBe('source-over')
  })
})

describe('the cabinet\'s animation loop', () => {
  let motionOff = false
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    setLiveRand(mulberry32(7)) // an unlucky seedless spin could start a bonus
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockImplementation(q => ({
      matches: motionOff, media: q, addEventListener: () => {}, removeEventListener: () => {}
    }) as unknown as MediaQueryList)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  async function run(reduce: boolean) {
    motionOff = reduce
    const f = fakeContext()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(f.c as never)
    const store = useSlotsStore()
    store.startSession(100_000)
    store.selectMachine('dragons-hoard')
    const wrapper = mount(DragonsHoardCabinet)
    const frames = () => f.calls.clearRect ?? 0
    const win = async (pay: number) => {
      store.spinOnce()
      store.lastOutcome = { ...store.lastOutcome!, coinsIn: 25, totalPayout: pay }
      vi.advanceTimersByTime(2100)
      await flushPromises()
    }
    return { f, wrapper, frames, win }
  }

  it('runs while shown, celebrates a real win, and stops when left', async () => {
    const { f, wrapper, frames, win } = await run(false)
    await win(2)
    const quiet = f.calls.ellipse ?? 0
    expect(wrapper.find('.vc-big').exists()).toBe(false) // paid 2 of 25: no party
    await win(300)
    expect(wrapper.find('.vc-big').text()).toBe('MEGA WIN')
    vi.advanceTimersByTime(300)
    expect(f.calls.ellipse).toBeGreaterThan(quiet)
    wrapper.unmount()
    const stopped = frames()
    vi.advanceTimersByTime(1000)
    expect(frames()).toBe(stopped)
  })

  it('draws a still picture, and never animates, with reduced motion', async () => {
    const { frames, win, wrapper } = await run(true)
    const still = frames()
    expect(still).toBeGreaterThan(0)
    await win(300)
    vi.advanceTimersByTime(1000)
    expect(frames()).toBe(still)
    wrapper.unmount()
  })
})
