// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LabExpectedMath from '../../app/components/lab/LabExpectedMath.vue'
import { SEVENS_ABLAZE } from '../../app/machines/sevens-ablaze'
import { exactRtp } from '../../app/engine'
import { labExpectedMath } from '../../app/utils/labMath'
import type { SimLabResult } from '../../app/engine/sessions'

const stubs = { NuxtLink: { template: '<a><slot /></a>' }, UIcon: true }
const model = labExpectedMath(SEVENS_ABLAZE, exactRtp(SEVENS_ABLAZE), { startCredits: 100, bet: 2, spinCap: 500 })

describe('LabExpectedMath', () => {
  it('says what the math expects', () => {
    const w = mount(LabExpectedMath, { props: { def: SEVENS_ABLAZE, model, result: null }, global: { stubs } })
    const t = w.text().toLowerCase()
    expect(t).toContain('what the math expects')
    expect(t).toContain('per spin')
    expect(t).toContain('luck')
    expect(w.text()).toMatch(/\$\d/) // dollar figures rendered
    expect(w.text()).toMatch(/\d[\d,]* spins/) // N₀ / bust-horizon rendered
  })

  it('reconciles the measured mean with the money the run really bet, luck included', () => {
    const result = {
      meanEnd: 92, machineId: 'sevens-ablaze', startCredits: 100, houseEdge: 0.05, avgCoinIn: 200, meanEndSe: 1.5, sessions: 2000
    } as SimLabResult
    const w = mount(LabExpectedMath, { props: { def: SEVENS_ABLAZE, model, result }, global: { stubs } })
    const t = w.find('[data-test="lab-reconcile"]').text().replace(/\s+/g, ' ')
    expect(t).toContain('$200.00 on average')
    expect(t).toContain('should have left with $90.00') // 100 − 5% of 200
    expect(t).toContain('they left with $92.00, $2.00 higher')
    expect(t).toContain('up to $3.00 either way')
    expect(t).not.toContain('not luck')
  })

  it('shows a computing state while the exact report is cold', () => {
    const w = mount(LabExpectedMath, { props: { def: SEVENS_ABLAZE, model: null, result: null }, global: { stubs } })
    expect(w.text().toLowerCase()).toContain('working it out')
  })
})
