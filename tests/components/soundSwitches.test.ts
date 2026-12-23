// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

/** Just enough Web Audio to see what is connected and how loud it is set. */
function fakeAudio() {
  const gains: { value: number, setTargetAtTime: (v: number) => void }[] = []
  const sources: { loop: boolean, start: ReturnType<typeof vi.fn> }[] = []
  const param = () => {
    const p = {
      value: 0,
      setTargetAtTime(v: number) {
        p.value = v
      }
    }
    return p
  }
  const node = (extra = {}) => ({ connect: (n: unknown) => n, disconnect: () => {}, ...extra })
  class Ctx {
    state = 'running'
    currentTime = 0
    destination = node()
    suspend = vi.fn()
    resume = vi.fn()
    createDynamicsCompressor = () => node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() })
    createGain = () => {
      const gain = param()
      gains.push(gain)
      return node({ gain })
    }

    createBufferSource = () => {
      const s = node({ loop: false, buffer: null, start: vi.fn() }) as never as (typeof sources)[number]
      sources.push(s)
      return s
    }

    decodeAudioData = async () => ({ duration: 94 })
  }
  vi.stubGlobal('AudioContext', Ctx)
  const fetched = vi.fn(async (_url: string) => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }))
  vi.stubGlobal('fetch', fetched)
  return { gains, sources, fetched }
}
const settle = () => new Promise(r => setTimeout(r, 5))

describe('sound switches', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('both start on, work separately, and are remembered', async () => {
    fakeAudio()
    const { default: SoundSwitches } = await import('../../app/components/game/SoundSwitches.vue')
    const w = mount(SoundSwitches, { global: { stubs: { UIcon: true } } })
    const state = () => w.findAll('[role="switch"]').map(b => b.attributes('aria-checked'))
    expect(state()).toEqual(['true', 'true'])
    await w.find('[data-test="sound-floor"]').trigger('click')
    expect(state()).toEqual(['true', 'false'])
    await w.find('[data-test="sound-machine"]').trigger('click')
    expect(state()).toEqual(['false', 'false'])
    await w.find('[data-test="sound-floor"]').trigger('click')
    await nextTick()
    expect(state()).toEqual(['false', 'true'])
    vi.resetModules()
    const again = await import('../../app/utils/audio')
    expect([again.isMuted(), again.isFloorMuted()]).toEqual([true, false])
  })

  it('the crowd loops on casino pages only, and its switch silences only it', async () => {
    const { gains, sources, fetched } = fakeAudio()
    const audio = await import('../../app/utils/audio')
    const crowdLoads = () => fetched.mock.calls.filter(c => c[0].includes('casino-floor')).length
    audio.unlockAudio()
    await settle()
    expect(crowdLoads()).toBe(0) // reading an article: nothing is even fetched
    const [machine, floor] = gains
    audio.setOnFloor(true)
    await settle()
    expect(crowdLoads()).toBe(1)
    expect(sources[0]!.loop).toBe(true)
    expect(floor!.value).toBeGreaterThan(0)
    audio.setFloorMuted(true)
    expect(floor!.value).toBe(0)
    expect(machine!.value).toBeGreaterThan(0)
    audio.setFloorMuted(false)
    audio.setMuted(true)
    expect(floor!.value).toBeGreaterThan(0)
    expect(machine!.value).toBe(0)
    audio.setOnFloor(false)
    expect(floor!.value).toBe(0)
    expect(sources).toHaveLength(1) // one crowd, however often it is toggled
  })
})
