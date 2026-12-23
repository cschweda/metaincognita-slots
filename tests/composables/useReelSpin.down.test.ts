// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useReelSpin } from '../../app/composables/useReelSpin'
import { useSlotsStore } from '../../app/stores/slots'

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
})
