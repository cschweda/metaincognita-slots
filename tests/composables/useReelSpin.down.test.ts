// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { stopReels, SUSPENSE_MS, useReelSpin } from '../../app/composables/useReelSpin'
import { lastReelOdds } from '../../app/engine/lastReel'
import type { LastReelOdds } from '../../app/engine/lastReel'
import { useSlotsStore } from '../../app/stores/slots'

vi.mock('../../app/engine/lastReel', () => ({ lastReelOdds: vi.fn(() => null) }))

const OLD = Array.from({ length: 5 }, () => ['AA', 'KK', 'QQ'])
const NEW = Array.from({ length: 5 }, () => ['DR', 'PH', 'KO'])

describe('useReelSpin direction: down', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => vi.useRealTimers())

  it('starts on the old symbols, falls to the outcome, settles exactly on it', async () => {
    const store = useSlotsStore()
    store.startSession(100000)
    store.selectMachine('dragons-hoard')
    const grid = ref(OLD)
    let api!: ReturnType<typeof useReelSpin>
    mount(defineComponent({
      setup() {
        api = useReelSpin({ reelCount: () => 5, visibleRows: 3, grid: () => grid.value, filler: () => ['TT'], stride: 100, direction: 'down' })
        return () => h('div')
      }
    }))
    store.spinning = true
    grid.value = NEW
    await nextTick()
    const strip = api.strips.value[0]!
    expect(strip.slice(0, 3)).toEqual(NEW[0])
    const top = -api.offsetY.value[0]! / 100 // the row at the top of the glass
    expect(strip.slice(top, top + 3)).toEqual(OLD[0])
    expect(api.durationMs.value[0]).toBe(0) // the jump back is not animated

    vi.advanceTimersByTime(50)
    expect(api.offsetY.value).toEqual([0, 0, 0, 0, 0])
    expect(api.durationMs.value[0]).toBeGreaterThan(0)

    vi.advanceTimersByTime(3000)
    expect(api.strips.value).toEqual(NEW)
    expect(api.revealed.value).toBe(5)
    expect(store.spinning).toBe(false)
  })
  function play(odds: LastReelOdds | null) {
    vi.mocked(lastReelOdds).mockReturnValue(odds)
    const store = useSlotsStore()
    store.startSession(100000)
    store.selectMachine('dragons-hoard')
    let api!: ReturnType<typeof useReelSpin>
    mount(defineComponent({
      setup() {
        api = useReelSpin({ reelCount: () => 5, visibleRows: 3, grid: () => store.lastOutcome?.grid ?? OLD, filler: () => ['TT'], stride: 100, direction: 'down' })
        return () => h('div')
      }
    }))
    store.spinOnce()
    return { store, api }
  }

  it('takes its time over the last reel when it can still win big', async () => {
    const { store, api } = play({ good: 3, of: 40 })
    await nextTick()
    // no hint before the others have landed: it sets off at the speed it always does
    const usual = -api.offsetY.value[0]! / 1980
    expect(-api.offsetY.value[4]! / (1980 + SUSPENSE_MS) / usual).toBeCloseTo(1, 1)
    vi.advanceTimersByTime(1700)
    expect(api.hot.value).toBe(-1)
    vi.advanceTimersByTime(100) // the fourth reel has landed
    expect([api.revealed.value, api.hot.value]).toEqual([4, 4])
    vi.advanceTimersByTime(SUSPENSE_MS)
    expect(store.spinning).toBe(true)
    vi.advanceTimersByTime(300)
    expect([store.spinning, api.revealed.value, api.hot.value]).toEqual([false, 5, -1])
    expect(api.strips.value).toEqual(store.lastOutcome!.grid)
  })

  it('lands on time when it can\'t', async () => {
    const { store, api } = play(null)
    await nextTick()
    vi.advanceTimersByTime(1900)
    expect(api.hot.value).toBe(-1)
    vi.advanceTimersByTime(150)
    expect(store.spinning).toBe(false)
  })

  it('a quick stop ends the suspense too', async () => {
    const { store, api } = play({ good: 3, of: 40 })
    await nextTick()
    vi.advanceTimersByTime(1900)
    expect(api.hot.value).toBe(4)
    stopReels()
    await nextTick()
    expect([store.spinning, api.hot.value]).toEqual([false, -1])
  })
})
