// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CabinetToolbar from '../../app/components/game/CabinetToolbar.vue'
import { useSlotsStore } from '../../app/stores/slots'
import { useTheater } from '../../app/composables/useTheater'

const stubs = {
  // NOTE: v-bind="$attrs" already forwards the parent's onClick to the native
  // button — do NOT also $emit('click'), or non-idempotent handlers (the
  // theater toggle) fire twice per click.
  UButton: { template: '<button v-bind="$attrs"><slot /></button>' },
  GameXrayModal: { props: ['open'], template: '<div data-test="xray-modal" :data-open="String(open)" />' },
  GameStatsModal: { props: ['open'], template: '<div data-test="stats-modal" :data-open="String(open)" />' },
  GameStoryModal: { props: ['open'], template: '<div data-test="story-modal" :data-open="String(open)" />' },
  GameParSheetModal: { props: ['open'], template: '<div data-test="par-modal" :data-open="String(open)" />' }
}

describe('CabinetToolbar', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('opens the X-ray over the machine', async () => {
    const w = mount(CabinetToolbar, { global: { stubs } })
    expect(w.find('[data-test="xray-modal"]').attributes('data-open')).toBe('false')
    await w.find('[data-test="open-xray"]').trigger('click')
    expect(w.find('[data-test="xray-modal"]').attributes('data-open')).toBe('true')
  })

  it('opens the stats for the machine', async () => {
    const w = mount(CabinetToolbar, { global: { stubs } })
    expect(w.find('[data-test="stats-modal"]').attributes('data-open')).toBe('false')
    await w.find('[data-test="open-stats"]').trigger('click')
    expect(w.find('[data-test="stats-modal"]').attributes('data-open')).toBe('true')
  })

  it('opens the story of the machine', async () => {
    const w = mount(CabinetToolbar, { global: { stubs } })
    expect(w.find('[data-test="story-modal"]').attributes('data-open')).toBe('false')
    await w.find('[data-test="open-story"]').trigger('click')
    expect(w.find('[data-test="story-modal"]').attributes('data-open')).toBe('true')
  })

  it('opens the PAR sheet modal', async () => {
    const w = mount(CabinetToolbar, { global: { stubs } })
    expect(w.find('[data-test="par-modal"]').attributes('data-open')).toBe('false')
    const par = w.findAll('button').find(b => b.text().includes('PAR sheet'))!
    await par.trigger('click')
    expect(w.find('[data-test="par-modal"]').attributes('data-open')).toBe('true')
  })

  it('has a theater button that enters theater mode', async () => {
    const t = useTheater()
    t.setTarget(document.createElement('div'))
    const w = mount(CabinetToolbar, { global: { stubs } })
    const btn = w.find('[data-test="enter-theater"]')
    expect(btn.exists()).toBe(true)
    await btn.trigger('click')
    expect(t.active.value).toBe(true)
    t.exit()
  })

  it('hides the theater button on a parked lock-reel machine', () => {
    const store = useSlotsStore()
    store.selectMachine('stop-and-lock-777')
    const w = mount(CabinetToolbar, { global: { stubs } })
    expect(w.find('[data-test="enter-theater"]').exists()).toBe(false)
  })

  it('shows the theater button on a floor machine', () => {
    const store = useSlotsStore()
    store.selectMachine('canal-royale')
    const w = mount(CabinetToolbar, { global: { stubs } })
    expect(w.find('[data-test="enter-theater"]').exists()).toBe(true)
  })
})
