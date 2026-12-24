// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import LabStatCards from '../../app/components/lab/LabStatCards.vue'
import type { SimLabResult } from '../../app/engine/sessions'

const stubs = { NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } }

// Only the fields the card grid reads matter for this display test.
const result = {
  machineId: 'wonder-wheel',
  sessions: 10_000,
  startCredits: 200,
  bet: 3,
  spinCap: 500,
  riskOfRuin: 0.25,
  pctAhead: 0.3,
  medianEnd: 50,
  meanEnd: 60,
  avgSpins: 120,
  avgMaxDrawdown: 40,
  empiricalRtp: 0.9,
  houseEdge: 0.1
} as unknown as SimLabResult

describe('LabStatCards', () => {
  it('says which machine and settings the results are for, and when they are out of date', async () => {
    setActivePinia(createPinia())
    const w = mount(LabStatCards, { props: { result }, global: { stubs } })
    expect(w.get('[data-test="lab-setup"]').text()).toContain('Results for Wonder Wheel')
    expect(w.get('[data-test="lab-setup"]').text()).toContain('10,000 sessions, each starting with $50, betting 3 coins ($0.75) a spin, for up to 500 spins')
    expect(w.find('[data-test="lab-stale"]').exists()).toBe(false)
    // 10,000 sessions of 120 spins on average, and why that is short of the cap
    expect(w.get('[data-test="lab-played"]').text()).toContain('1,200,000 spins played in all. 25.00% of sessions ran out of money before the cap, so the average session lasted 120 of its 500 spins.')
    await w.setProps({ stale: true })
    expect(w.get('[data-test="lab-stale"]').text()).toContain('Press Run simulation')
  })

  it('glosses every stat in plain English and links the glossary', () => {
    setActivePinia(createPinia())
    const w = mount(LabStatCards, { props: { result }, global: { stubs } })
    // every card carries a plain-English title gloss
    const cards = w.findAll('[data-test="lab-stat"]')
    expect(cards.length).toBe(8)
    for (const c of cards) {
      expect((c.attributes('title') ?? '').length, `${c.text()} needs a gloss`).toBeGreaterThan(20)
    }
    // and the footer points at the glossary
    const hrefs = w.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toContain('/learn/glossary')
  })
})
