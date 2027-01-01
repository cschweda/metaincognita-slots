// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import LearnIndex from '../../app/pages/learn/index.vue'
import { FLOOR_ART } from '../../app/components/floor/floorArt'
import { useTrophyStore } from '../../app/stores/trophies'
import { PAMPHLETS, SHELVES } from '../../app/utils/pamphlets'
import { PAGES } from '../../app/utils/seo'
import { LESSONS } from '../../app/utils/trophies'

const pages = import.meta.glob<{ default: Component }>('../../app/pages/learn/*.vue', { eager: true })
const pageFor = (to: string): Component => pages[`../../app/pages${to}.vue`]!.default
const stubs = {
  NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
  UIcon: true,
  UButton: { template: '<button><slot /></button>' }
}
const open = async (to: string) => {
  const w = mount(pageFor(to), { global: { stubs } })
  await nextTick()
  await nextTick()
  return w
}
const words = (el: Element): string => (el.textContent ?? '').replace(/\s+/g, ' ')

describe('the pamphlet rack', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('has one pamphlet for every lesson, plus the glossary', () => {
    expect(PAMPHLETS.map(p => p.to).sort()).toEqual([...LESSONS, '/learn/glossary'].sort())
    for (const p of PAMPHLETS) {
      expect(PAGES[`${p.to}/`], p.to).toBeDefined()
      expect(FLOOR_ART[p.art], p.art).toBeDefined()
      expect(p.question.endsWith('?'), p.question).toBe(true)
    }
    expect(SHELVES.flatMap(s => s.pamphlets)).toEqual(PAMPHLETS)
  })

  it('shows every question, stamps the ones you have read, and leads to the count room', async () => {
    const w = mount(LearnIndex, { global: { stubs } })
    const links = w.findAll('a[data-test="pamphlet"]')
    expect(links.map(a => a.attributes('href'))).toEqual(PAMPHLETS.map(p => p.to))
    links.forEach((a, i) => expect(a.text()).toContain(PAMPHLETS[i]!.question))
    expect(w.findAll('[data-test="lesson-done"]')).toHaveLength(0)
    useTrophyStore().lessons = ['/learn/myths']
    await nextTick()
    expect(w.findAll('[data-test="lesson-done"]')).toHaveLength(1)
    expect(w.find('a[href="/sim-lab"]').text()).toContain('count room')
  })
})

describe.each(PAMPHLETS)('$to', ({ to, question }) => {
  beforeEach(() => setActivePinia(createPinia()))

  it('opens on its own question and offers another', async () => {
    const w = await open(to)
    expect(w.findAll('h1')).toHaveLength(1)
    expect(w.get('h1').text()).toBe(question)
    const next = w.get('[data-test="next-pamphlet"]').attributes('href')
    expect(PAMPHLETS.some(p => p.to === next && p.to !== to)).toBe(true)
  })

  // A new word is fine once it has been explained, which is what the folds are for.
  it.runIf(to !== '/learn/glossary')('uses everyday words outside the folds', async () => {
    const w = await open(to)
    const el = w.element.cloneNode(true) as Element
    el.querySelectorAll('details').forEach(d => d.remove())
    const jargon = /\b(RTP|RNG|LDWs?|PAR(?! sheet)|N₀|EV|Markov|variance|volatility|standard deviation|sd|probability|P\(|binomial|additive(ly)?|multiplicative(ly)?|seeded|engine|render time|virtual|physical|scatter|absorb\w*|respins?|drawdowns?|bankrolls?|coin-in|stake|enumerat\w*|independent|reinforcement|progressive|i\.i\.d)\b/gi
    expect(words(el).match(jargon) ?? []).toEqual([])
  })

  it('never shows the reader our code', async () => {
    const w = await open(to)
    expect(w.findAll('code')).toHaveLength(0)
    expect(words(w.element)).not.toMatch(/render time|seeded|exactRtp|Monte.Carlo/i)
  })
})
