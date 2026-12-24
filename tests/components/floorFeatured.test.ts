// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import FeaturedMachine from '../../app/components/floor/FeaturedMachine.vue'
import { FEATURED_COPY } from '../../app/components/floor/featuredCopy'
import { FLOOR_ART } from '../../app/components/floor/floorArt'
import { FLOOR } from '../../app/machines'
import { exactRtp } from '../../app/engine/exactRtp'
import { labReportOpts } from '../../app/utils/floorIntel'
import { featuredId, HEADLINERS, nextFeatured, pickFeatured } from '../../app/utils/featured'
import { WONDER_WHEEL } from '../../app/machines/wonder-wheel'
import { TEMPLE_OF_GOLD } from '../../app/machines/temple-of-gold'

const stubs = { UIcon: true, NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } }

describe('the revolving Featured slot', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('every modern machine takes a turn, and no older one does', () => {
    const modern = FLOOR.filter(d => FLOOR_ART[d.id]!.era === 'modern').map(d => d.id)
    expect([...HEADLINERS].sort()).toEqual(modern.sort())
    expect(HEADLINERS).toContain(featuredId.value)
  })

  it('never shows the same machine twice running, and can reach all the others', () => {
    for (const last of HEADLINERS) {
      const seen = new Set(Array.from({ length: 100 }, (_, i) => pickFeatured(last, () => i / 100)))
      expect([...seen].sort()).toEqual(HEADLINERS.filter(id => id !== last).sort())
    }
    for (let i = 0; i < 20; i++) {
      const before = featuredId.value
      nextFeatured()
      expect(featuredId.value).not.toBe(before)
    }
  })

  it.each(FLOOR.filter(d => HEADLINERS.includes(d.id)).map(d => [d.id, d] as [string, typeof d]))('%s states its true payback', (id, def) => {
    const said = FEATURED_COPY[id]!.facts.join(' ').match(/([\d.]+)%/)![1]!
    const exact = exactRtp(def, labReportOpts(def, def.maxCoins)).rtpPerCoin * 100
    expect(exact.toFixed(said.split('.')[1]?.length ?? 0)).toBe(said)
  })

  it('renders whichever def it is handed — the housing is data-driven', () => {
    const wheel = mount(FeaturedMachine, { props: { def: WONDER_WHEEL }, global: { stubs } })
    expect(wheel.text()).toContain('WONDER WHEEL')
    expect(wheel.text().toLowerCase()).toContain('wedge weight')
    const temple = mount(FeaturedMachine, { props: { def: TEMPLE_OF_GOLD }, global: { stubs } })
    expect(temple.text()).toContain('TEMPLE OF GOLD')
    expect(temple.text().toLowerCase()).toContain('free play')
  })
})
