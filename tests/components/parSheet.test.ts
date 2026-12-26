// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ParSheetModal from '../../app/components/game/ParSheetModal.vue'
import { useSlotsStore } from '../../app/stores/slots'
import { exactRtp } from '../../app/engine'
import { formatPercent } from '../../app/utils/format'

function setup(machineId: string) {
  setActivePinia(createPinia())
  localStorage.clear()
  const store = useSlotsStore()
  store.startSession(100_000)
  store.selectMachine(machineId)
  const wrapper = mount(ParSheetModal, {
    props: { open: true },
    global: {
      stubs: {
        UIcon: true,
        UModal: { template: '<div><slot name="body" /></div>' },
        UButton: { template: '<button v-bind="$attrs" @click="$emit(\'click\')"><slot /></button>' }
      }
    }
  })
  return { store, wrapper }
}

describe('ParSheetModal', () => {
  beforeEach(() => localStorage.clear())

  it('stock-rush: shows the exact level-4 RTP, flag table, and bonus values', async () => {
    const { store, wrapper } = setup('stock-rush')
    await wrapper.find('[data-test="tab-math"]').trigger('click')
    // the report computes lazily (30 ms paint delay) — wait it out
    await new Promise(resolve => setTimeout(resolve, 80))
    await wrapper.vm.$nextTick()
    // Derived exactly the way the modal computes it (ParSheetModal.vue math
    // watcher); the engine-side FROZEN value lives in machines-pachislo.test.ts.
    const report = exactRtp(store.currentDef!, { oddsLevel: store.currentState!.pachislo!.oddsLevel })
    expect(report.rtpPerCoin).toBeGreaterThan(0.5) // guard against a degenerate derivation
    expect(report.rtpPerCoin).toBeLessThan(1.05)
    expect(wrapper.text()).toContain(formatPercent(report.rtpPerCoin, 4))
    expect(wrapper.text()).toMatch(/big/i)
    await wrapper.find('[data-test="tab-paytable"]').trigger('click')
    expect(wrapper.text()).toContain('16384') // the lottery denominator is shown, not hidden
    await wrapper.find('[data-test="tab-strips"]').trigger('click')
    expect(wrapper.text()).toMatch(/Bell\s*×\s*5/) // reel-1 composition
  })

  it('sevens-ablaze: the math tab states the break-even meter the history promises', async () => {
    const { wrapper } = setup('sevens-ablaze')
    await wrapper.find('[data-test="tab-math"]').trigger('click')
    await new Promise(resolve => setTimeout(resolve, 80))
    await wrapper.vm.$nextTick()
    const box = wrapper.find('[data-test="break-even"]')
    expect(box.exists()).toBe(true)
    expect(box.text()).toMatch(/3,5\d\d/) // ~3,5xx credits
    expect(box.text()).toContain('short of break-even') // a fresh meter sits at reset (2,000)
  })

  it('every progressive states its long-run RTP, with or without a break-even box', async () => {
    const { wrapper } = setup('series-e-3line')
    await wrapper.find('[data-test="tab-math"]').trigger('click')
    await vi.waitFor(() => expect(wrapper.find('[data-test="long-run"]').exists()).toBe(true), 10_000)
    expect(wrapper.find('[data-test="break-even"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="long-run"]').text()).toMatch(/89\.\d\d%/)
  })

  it('a machine with no single meter shows no break-even box', async () => {
    const { wrapper } = setup('diamond-doubler')
    await wrapper.find('[data-test="tab-math"]').trigger('click')
    await new Promise(resolve => setTimeout(resolve, 80))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-test="break-even"]').exists()).toBe(false)
  })

  it('stepper: strips tab includes Telnaes virtual weights', async () => {
    const { wrapper } = setup('diamond-doubler')
    await wrapper.find('[data-test="tab-strips"]').trigger('click')
    expect(wrapper.text()).toMatch(/of 72/) // virtual entries per reel
  })

  it('lock-reel: paytable shows cash values, prizes, the 777 bonus row + explainer', async () => {
    const { wrapper } = setup('stop-and-lock-777')
    await wrapper.find('[data-test="tab-paytable"]').trigger('click')
    const text = wrapper.text()
    // cash-collect values (labels $1/$2/$5) and the cash-collect note
    expect(text).toMatch(/cash collect/i)
    expect(text).toMatch(/\$5/)
    // fixed prizes + the GRAND with its grid-fill label and value
    expect(text).toMatch(/MINI/)
    expect(text).toMatch(/MAJOR/)
    expect(text).toMatch(/GRAND/)
    expect(text).toContain('460') // GRAND credit value
    // the 777 BONUS rows: trigger odds (1 in 96) + bonus EV
    expect(text).toMatch(/777 BONUS/i)
    expect(text).toContain('1 in 96')
    // explainer: collection / no paylines / skill-stop / hold-and-spin
    const explainer = wrapper.find('[data-test="lock-explainer"]')
    expect(explainer.exists()).toBe(true)
    expect(explainer.text()).toMatch(/skill-stop/i)
    expect(explainer.text()).toMatch(/hold-and-spin/i)
    expect(explainer.text()).toMatch(/See the strips, know the edge/i)
  })

  it('lock-reel: strips tab surfaces the denser 777 bonus strips', async () => {
    const { wrapper } = setup('stop-and-lock-777')
    await wrapper.find('[data-test="tab-strips"]').trigger('click')
    const bonus = wrapper.find('[data-test="bonus-strips"]')
    expect(bonus.exists()).toBe(true)
    // the bonus strips note its denser cells (40-cell strips) feeding the hold-and-spin
    expect(bonus.text()).toMatch(/40 cells/i)
    expect(bonus.text()).toMatch(/hold-and-spin/i)
  })

  it('lock-reel: math tab shows the exact computed RTP and friendly breakdown labels', async () => {
    await import('../../app/engine/parked') // the parked families' math loads on demand
    const { store, wrapper } = setup('stop-and-lock-777')
    await wrapper.find('[data-test="tab-math"]').trigger('click')
    await vi.waitFor(() => expect(wrapper.text()).toMatch(/Base collect/i), 10_000)
    const text = wrapper.text()
    // Derived the way the modal computes it; engine-side frozen value lives
    // in machines-lockreel.test.ts ('freezes the exact rtpPerCoin').
    const report = exactRtp(store.currentDef!, { coins: store.currentBet })
    expect(report.rtpPerCoin).toBeGreaterThan(0.5)
    expect(report.rtpPerCoin).toBeLessThan(1.05)
    expect(text).toContain(formatPercent(report.rtpPerCoin, 4))
    expect(text).toMatch(/Base collect/i)
    expect(text).toMatch(/GRAND \(grid fill\)/i)
  })

  it('wheel: the strips tab describes virtual reels, not a 24-cell video strip', async () => {
    const { wrapper } = setup('wonder-wheel')
    expect(wrapper.text()).toMatch(/VIRTUAL entries/)
    expect(wrapper.text()).not.toMatch(/24-cell/)
  })

  it('bally: progressive rows show their meters, not the placeholder pay', async () => {
    for (const [id, pay] of [['series-e-3line', '5,000+ or 1,000+ cr'], ['series-e-multiplier', '6,000+ cr @ 3 coins']] as const) {
      const { wrapper } = setup(id)
      await wrapper.find('[data-test="tab-paytable"]').trigger('click')
      expect(wrapper.text()).toContain(pay)
    }
  })

  it('video: the paytable includes the scatter, free-spin, orb and Grand awards', async () => {
    const canal = setup('canal-royale').wrapper
    await canal.find('[data-test="tab-paytable"]').trigger('click')
    expect(canal.text()).toContain('×20 total bet')
    expect(canal.text()).toContain('10 free spins')
    const ruby = setup('ruby-of-gargoyle').wrapper
    await ruby.find('[data-test="tab-paytable"]').trigger('click')
    expect(ruby.text()).toContain('×3 the total')
    expect(ruby.text()).toContain('GRAND')
  })
})
