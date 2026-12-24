// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { reactive } from 'vue'
import AppTour from '../../app/components/AppTour.vue'
import { useTour } from '../../app/composables/useTour'
import { useSlotsStore } from '../../app/stores/slots'
import { useTrophyStore } from '../../app/stores/trophies'

const route = reactive({ path: '/' })
enableAutoUnmount(afterEach)

describe('Lulu\'s tour', () => {
  const tour = useTour()
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    route.path = '/'
    vi.stubGlobal('useRoute', () => route)
    vi.stubGlobal('navigateTo', async (p: string) => {
      route.path = p
    })
    tour.stop()
    tour.offered.value = true
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })
  async function begin() {
    await tour.start()
    return mount(AppTour)
  }

  it('goes from hello to the ticket, and earns its trophy', async () => {
    const store = useSlotsStore()
    const w = await begin()
    const press = () => w.find('[data-test="tour-go"]').trigger('click')
    expect(store.currentMachineId).toBe('diamond-doubler')
    await press()
    expect(w.text()).toContain('It costs $3.')
    await press()
    expect(w.find('[data-test="tour-go"]').attributes('disabled')).toBeDefined()
    store.revealDone()
    await w.vm.$nextTick()
    expect(tour.step.value).toBe('more')
    for (let i = 0; i < 4; i++) {
      store.spinOnce() // the machine's own button counts too
      await w.vm.$nextTick()
      store.revealDone()
      await w.vm.$nextTick()
    }
    expect([tour.step.value, store.stats.spins]).toEqual(['xray', 5])
    await press()
    expect([tour.xrayOpen.value, tour.step.value]).toEqual([true, 'xray'])
    tour.xrayOpen.value = false
    await w.vm.$nextTick()
    expect(tour.step.value).toBe('leave')
    await press()
    await w.vm.$nextTick()
    expect([route.path, tour.step.value]).toEqual(['/', 'ticket'])
    await press()
    expect([tour.step.value, tour.offered.value, useTrophyStore().earned.includes('tour')]).toEqual([null, false, true])
    expect(document.body.dataset.tour).toBeUndefined()
  })

  it('stops quietly if you wander off, and is still on offer', async () => {
    const w = await begin()
    route.path = '/learn'
    await w.vm.$nextTick()
    expect([tour.step.value, tour.offered.value]).toEqual([null, true])
  })

  it('skipping ends it for good, with no trophy', async () => {
    const w = await begin()
    await w.find('[data-test="tour-skip"]').trigger('click')
    expect([tour.step.value, tour.offered.value, useTrophyStore().earned]).toEqual([null, false, []])
  })

  it('moves on to the X-ray if the money runs out', async () => {
    const store = useSlotsStore()
    store.startSession(100)
    const w = await begin()
    await w.find('[data-test="tour-go"]').trigger('click')
    await w.find('[data-test="tour-go"]').trigger('click')
    expect(tour.step.value).toBe('xray')
  })
})
