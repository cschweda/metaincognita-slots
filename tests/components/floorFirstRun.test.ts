// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import IndexPage from '../../app/pages/index.vue'
import { FLOOR } from '../../app/machines'
import { eraOf } from '../../app/utils/era'
import { featuredId } from '../../app/utils/featured'

const stubs = {
  NuxtLink: { template: '<a><slot /></a>' },
  UButton: true,
  UIcon: true,
  FloorBankrollSetup: { template: '<form data-test="bankroll-setup" />' },
  FloorFeaturedMachine: { props: ['def'], template: '<div data-test="featured-card">{{ def.id }}</div>' },
  FloorMachineCard: { props: ['def'], template: '<div data-test="machine-card">{{ def.id }}</div>' }
}

function ids(w: ReturnType<typeof mount>, sel: string) {
  return w.findAll(`[data-test="${sel}"]`).map(el => el.text())
}

// First-run: a brand-new visitor sees the WHOLE floor — the headliner AND every
// other machine — before inventing a bankroll. The floor is a showroom you can
// walk; the bankroll is dialed on the way into a betting cabinet, not at the door.
describe('floor first-run (no session yet)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('features the current headliner', () => {
    const w = mount(IndexPage, { global: { stubs } })
    expect(w.find('[data-test="featured-card"]').text()).toBe(featuredId.value)
  })

  it('shows EVERY other machine on the grid — nothing hides behind the bankroll gate', () => {
    const w = mount(IndexPage, { global: { stubs } })
    const cards = ids(w, 'machine-card')
    // the headliner is on the big card, everyone else is on the grid: all visible
    const out = FLOOR.filter(d => eraOf(d.id) !== 'vintage') // the vintage ones are through the door
    expect(cards).toHaveLength(out.length - 1)
    expect(cards).not.toContain(featuredId.value)
    expect([...cards, featuredId.value].sort()).toEqual(out.map(d => d.id).sort())
    expect(w.find('[data-test="back-room-door"]').exists()).toBe(true)
  })

  it('the free-play trainer rides the grid like any other machine', () => {
    featuredId.value = 'wonder-wheel' // on a visit where the trainer is not the headliner
    const w = mount(IndexPage, { global: { stubs } })
    expect(ids(w, 'machine-card')).toContain('temple-of-gold')
    expect(w.text().toLowerCase()).toContain('free play')
  })

  it('puts the machines before everything that would talk you into something', () => {
    const w = mount(IndexPage, { global: { stubs } })
    const html = w.html()
    for (const later of ['bankroll-setup', 'back-room-door']) expect(html.indexOf('machine-card')).toBeLessThan(html.indexOf(later))
    expect(w.find('[data-test="night-door"]').exists()).toBe(true)
    expect(w.find('[data-test="night-invite"]').exists()).toBe(false) // it has a page of its own
    expect(w.text()).toContain('You start with $1,000')
  })

  it('still offers the bankroll setup', () => {
    const w = mount(IndexPage, { global: { stubs } })
    expect(w.find('[data-test="bankroll-setup"]').exists()).toBe(true)
  })
})
