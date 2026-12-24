// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LabCompare from '../../app/components/lab/LabCompare.vue'
import { createSimLabRun } from '../../app/engine/sessions'
import type { SimLabResult } from '../../app/engine/sessions'
import { FLOOR } from '../../app/machines'
import { compareSide, compareWords, money } from '../../app/utils/labCompare'

function play(machineId: string, dollars: number, bet: number): SimLabResult {
  const def = FLOOR.find(m => m.id === machineId)!
  const run = createSimLabRun(def, {
    machineId, startCredits: dollars * 100 / def.denominationCents, bet, spinCap: 100, sessions: 200, seed: 7, progressiveMode: 'static'
  })
  run.runBatch(200)
  return run.result()
}
const lulu = play('big-lulu', 1000, 1)
const hoof = play('thunderhoof', 1000, 40)
const stubs = { UButton: true, UModal: true }

describe('LabCompare', () => {
  it('puts both machines in the same money', () => {
    const [a, b] = [compareSide(lulu), compareSide(hoof)]
    expect([a.startCents, b.startCents]).toEqual([100_000, 100_000])
    expect([a.spinCents, b.spinCents]).toEqual([1000, 40])
    for (const s of [a, b]) expect(s.bust + s.behind + s.ahead).toBeCloseTo(1, 9)
  })

  it('shows a row per question, a bar per machine and a line per machine', () => {
    const w = mount(LabCompare, { props: { first: lulu, second: hoof, stale: true }, global: { stubs } })
    expect(w.text()).toContain('Big Lulu against Thunderhoof')
    const spin = w.findAll('[data-test="compare-row"]').find(r => r.text().includes('One spin costs'))!
    expect(spin.findAll('td').map(c => c.text())).toEqual(['$10.00', '$0.40'])
    expect(w.findAll('[data-test="compare-bar"]')).toHaveLength(2)
    expect(w.findAll('[data-test="compare-line"]')).toHaveLength(2)
    expect(w.find('[data-test="compare-stale"]').exists()).toBe(true)
  })

  it('explains the gap by the money bet, only when that is what differs', () => {
    const [a, b] = [compareSide(lulu), compareSide(hoof)]
    expect(compareWords(a, b).join(' ')).toContain('how much gets bet')
    expect(compareWords(a, { ...a, name: 'Twin' }).join(' ')).toContain('similar amount on both')
  })

  it('says nobody rather than 0.0%', () => {
    const [a, b] = [compareSide(lulu), compareSide(hoof)]
    expect(compareWords({ ...a, bust: 0.631 }, { ...b, bust: 0 })[1]).toBe('63.1% went bust on Big Lulu, against nobody on Thunderhoof.')
    expect(compareWords({ ...a, bust: 0 }, { ...b, bust: 0 })[1]).toBe('Nobody went bust on either machine.')
  })

  it('says so when whole coins make the starting money differ', () => {
    const [a, b] = [compareSide(lulu), compareSide(hoof)]
    expect(compareWords(a, b).join(' ')).not.toContain('not quite the same')
    expect(compareWords(a, { ...b, startCents: 99_960 }).join(' ')).toContain('$1,000.00 against $999.60')
  })

  it('writes exact money with commas', () => {
    expect([5, 100_000, 123_456_789, -250_000].map(money)).toEqual(['$0.05', '$1,000.00', '$1,234,567.89', '-$2,500.00'])
  })
})
