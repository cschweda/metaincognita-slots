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
      },
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {}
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
    createWaveShaper = () => node({ curve: null })
    createGain = () => {
      const gain = param()
      gains.push(gain)
      return node({ gain })
    }

    createBufferSource = () => {
      const s = node({ loop: false, buffer: null, playbackRate: param(), start: vi.fn(), stop: vi.fn() }) as never as (typeof sources)[number]
      sources.push(s)
      return s
    }

    createBiquadFilter = () => node({ type: '', frequency: param(), Q: param() })
    sampleRate = 8000
    createOscillator = () => node({ type: '', frequency: param(), start: () => {}, stop: () => {} })
    createBuffer = (_: number, length: number) => ({ getChannelData: () => new Float32Array(length) })
    createStereoPanner = () => node({ pan: param() })
    createDelay = () => node({ delayTime: param() })
    decodeAudioData = async () => ({ duration: 94 })
  }
  const made: Ctx[] = []
  vi.stubGlobal('AudioContext', class extends Ctx {
    constructor() {
      super()
      made.push(this)
    }
  })
  const fetched = vi.fn(async (_url: string) => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }))
  vi.stubGlobal('fetch', fetched)
  return { gains, sources, fetched, made }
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

  it('a tap brings the sound back after a phone takes it away, or freezes it', async () => {
    vi.useFakeTimers()
    try {
      const { made } = fakeAudio()
      const audio = await import('../../app/utils/audio')
      audio.wakeAudio()
      const c = made[0]!
      expect(c.resume).not.toHaveBeenCalled()
      c.state = 'interrupted' // what an iPhone calls it after a call or a locked screen
      audio.wakeAudio()
      expect(c.resume).toHaveBeenCalledTimes(1)
      c.state = 'running'
      for (const t of [1, 2, 3]) { // healthy: left alone
        c.currentTime = t
        audio.wakeAudio()
        vi.advanceTimersByTime(1000)
      }
      expect(c.suspend).not.toHaveBeenCalled()
      audio.wakeAudio() // says it is running, but the clock has stopped
      expect([c.suspend.mock.calls.length, c.resume.mock.calls.length]).toEqual([1, 2])
      expect(made).toHaveLength(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('the lobby is louder than the room around a machine, and the crowd switch rules all of it', async () => {
    const { gains, sources } = fakeAudio()
    const audio = await import('../../app/utils/audio')
    audio.unlockAudio()
    const [, floor, lobby] = gains
    audio.setOnFloor(true, false)
    await settle()
    const atMachine = floor!.value
    expect(lobby!.value).toBe(0)
    audio.setOnFloor(true, true)
    expect(floor!.value).toBeGreaterThan(atMachine)
    expect(lobby!.value).toBeGreaterThan(0)
    expect(sources.filter(s => s.loop)).toHaveLength(2) // a second, deeper crowd

    audio.setMuted(true) // the machine switch leaves the room alone
    expect(lobby!.value).toBeGreaterThan(0)
    audio.setFloorMuted(true)
    expect([floor!.value, lobby!.value]).toEqual([0, 0])
    audio.setFloorMuted(false)
    audio.setOnFloor(true, false) // sat down at a machine
    expect([floor!.value, lobby!.value]).toEqual([atMachine, 0])
  })

  it('machines across the lobby play at their own times, and stop when you leave', async () => {
    vi.useFakeTimers()
    try {
      const { gains } = fakeAudio()
      const audio = await import('../../app/utils/audio')
      audio.unlockAudio()
      audio.setMuted(true) // still heard: they belong to the room
      const before = gains.length
      audio.setOnFloor(true, true)
      await vi.advanceTimersByTimeAsync(6000)
      const heard = gains.length
      expect(heard).toBeGreaterThan(before + 4)
      audio.setOnFloor(true, false)
      await vi.advanceTimersByTimeAsync(6000)
      expect(gains.length).toBe(heard)
    } finally {
      vi.useRealTimers()
    }
  })

  it('a jackpot across the room is rare, and every sound fits its slot', async () => {
    const { nextLobbySound } = await import('../../app/utils/lobbyMachines')
    const jackpot = nextLobbySound(0.01).play
    expect(nextLobbySound(0.5).play).not.toBe(jackpot)
    for (const roll of [0, 0.1, 0.5, 0.7, 0.99]) {
      const s = nextLobbySound(roll)
      expect(s.wait).toBeGreaterThan(0.3)
      expect(s.seconds).toBeGreaterThan(2)
    }
  })
})
