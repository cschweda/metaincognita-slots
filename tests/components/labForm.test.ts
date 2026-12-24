// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LabForm from '../../app/components/lab/LabForm.vue'
import { FLOOR } from '../../app/machines'
import type { SimRunParams } from '../../app/composables/useSimWorker'

const stubs = { UButton: { template: '<button v-bind="$attrs" @click="$emit(\'click\')"><slot /></button>' }, UIcon: true }

describe('LabForm', () => {
  beforeEach(() => localStorage.clear())
  it('emits a run payload with dollars converted to credits', async () => {
    // canal-royale denomination is 1 cent → $20 = 2000 credits; default bet = maxCoins
    const w = mount(LabForm, { props: { running: false }, global: { stubs } })
    await w.find('[data-test="machine"]').setValue('canal-royale')
    await w.find('[data-test="bankroll"]').setValue('20')
    await w.find('[data-test="run"]').trigger('click')
    const ev = w.emitted('run')
    expect(ev).toBeTruthy()
    const payload = ev![0]![0] as Record<string, number | string>
    expect(payload.machineId).toBe('canal-royale')
    expect(payload.startCredits).toBe(2000)
    expect(payload.sessions).toBeGreaterThan(0)
  })

  it('warns above 50k sessions but still allows running', async () => {
    const w = mount(LabForm, { props: { running: false }, global: { stubs } })
    await w.find('[data-test="sessions"]').setValue('80000')
    expect(w.text().toLowerCase()).toMatch(/slow|while|large/)
    expect(w.find('[data-test="run"]').attributes('disabled')).toBeUndefined()
  })

  it('clamps bet to the new machine maxCoins when the machine changes', async () => {
    const w = mount(LabForm, { props: { running: false }, global: { stubs } })
    await w.find('[data-test="bet"]').setValue('999')
    await w.find('[data-test="machine"]').setValue('diamond-doubler')
    await w.find('[data-test="run"]').trigger('click')
    const payload = w.emitted('run')![0]![0] as SimRunParams
    const maxCoins = FLOOR.find(m => m.id === 'diamond-doubler')!.maxCoins
    expect(payload.bet).toBeLessThanOrEqual(maxCoins)
    expect(payload.bet).toBeGreaterThanOrEqual(1)
  })

  it('emits live change payloads: immediately on mount and on every edit', async () => {
    const w = mount(LabForm, { props: { running: false }, global: { stubs } })
    const initial = w.emitted('change')
    expect(initial).toBeTruthy() // immediate watch: the math panel is never blank
    await w.find('[data-test="machine"]').setValue('canal-royale')
    await w.find('[data-test="bankroll"]').setValue('20')
    const evs = w.emitted('change')!
    const last = evs[evs.length - 1]![0] as Record<string, number | string>
    expect(last.startCredits).toBe(2000) // $20 at canal-royale's 1¢ denom
  })

  it('locks the bet to the required one on fixed-bet machines', async () => {
    const w = mount(LabForm, { props: { running: false }, global: { stubs } })
    for (const id of ['dragons-hoard', 'stock-rush', 'temple-of-gold']) {
      await w.find('[data-test="machine"]').setValue(id)
      expect(w.find('[data-test="bet"]').attributes('disabled'), id).toBeDefined()
      await w.find('[data-test="run"]').trigger('click')
      const runs = w.emitted('run')!
      const payload = runs[runs.length - 1]![0] as SimRunParams
      expect(payload.bet, id).toBe(FLOOR.find(m => m.id === id)!.maxCoins)
    }
    await w.find('[data-test="machine"]').setValue('diamond-doubler')
    expect(w.find('[data-test="bet"]').attributes('disabled')).toBeUndefined()
  })

  it('caps spin cap and sessions so a typo cannot exhaust memory', async () => {
    const w = mount(LabForm, { props: { running: false }, global: { stubs } })
    await w.find('[data-test="cap"]').setValue('5000000000')
    await w.find('[data-test="sessions"]').setValue('5000000000')
    await w.find('[data-test="run"]').trigger('click')
    const payload = w.emitted('run')![0]![0] as SimRunParams
    expect(payload.spinCap).toBe(1_000_000)
    expect(payload.sessions).toBe(1_000_000)
  })

  const open = () => mount(LabForm, { props: { running: false }, global: { stubs } })
  const value = (w: ReturnType<typeof open>, field: string) => (w.find(`[data-test="${field}"]`).element as HTMLInputElement).value

  it('remembers every setting the next time the Lab opens', async () => {
    const w = open()
    await w.find('[data-test="machine"]').setValue('sevens-ablaze')
    await w.find('[data-test="bankroll"]').setValue('75')
    await w.find('[data-test="bet"]').setValue('1')
    await w.find('[data-test="cap"]').setValue('5000')
    await w.find('[data-test="sessions"]').setValue('200')
    await w.find('[data-test="run"]').trigger('click')
    w.unmount()
    const again = open()
    expect(['machine', 'bankroll', 'bet', 'cap', 'sessions'].map(f => value(again, f)))
      .toEqual(['sevens-ablaze', '75', '1', '5000', '200'])
  })

  it('falls back to the defaults when the saved settings make no sense', () => {
    for (const bad of ['not json', '{"machineId":"no-such-machine"}', '{"machineId":"sevens-ablaze","spinCap":-5,"sessions":"x","bankrollDollars":null,"bet":99}']) {
      localStorage.setItem('slots-sim-lab-settings', bad)
      const w = open()
      expect([value(w, 'bankroll'), value(w, 'cap'), value(w, 'sessions')], bad).toEqual(['50', '500', '10000'])
      expect(Number(value(w, 'bet')), bad).toBe(FLOOR.find(m => m.id === value(w, 'machine'))!.maxCoins)
    }
  })

  it('draws fresh luck for every run, so repeating a run is a new experiment', async () => {
    const w = open()
    for (let i = 0; i < 3; i++) await w.find('[data-test="run"]').trigger('click')
    const seeds = w.emitted('run')!.map(e => (e[0] as SimRunParams).seed)
    expect(seeds.length).toBeGreaterThanOrEqual(3)
    expect(new Set(seeds).size).toBe(seeds.length)
  })

  it('spells out sessions times spin cap', async () => {
    const w = open()
    await w.find('[data-test="cap"]').setValue('5000')
    expect(w.get('[data-test="lab-cap-help"]').text().replace(/\s+/g, ' ')).toContain('10,000 sessions × up to 5,000 spins = at most 50,000,000 spins.')
  })

  it('sends a second machine the same money and limits, and remembers it', async () => {
    const w = open()
    await w.find('[data-test="machine"]').setValue('big-lulu')
    await w.find('[data-test="bankroll"]').setValue('1000')
    expect(w.find('[data-test="compare-bet"]').exists()).toBe(false)
    await w.find('[data-test="run"]').trigger('click')
    expect(w.emitted('run')!.at(-1)![1]).toBeNull()

    await w.find('[data-test="compare"]').setValue('thunderhoof')
    expect(w.find('[data-test="compare-bet"]').attributes('disabled')).toBeDefined()
    await w.find('[data-test="run"]').trigger('click')
    const [a, b] = w.emitted('run')!.at(-1) as [SimRunParams, SimRunParams]
    expect([a.machineId, a.startCredits, a.bet]).toEqual(['big-lulu', 100, 1]) // $10 coins
    expect([b.machineId, b.startCredits, b.bet]).toEqual(['thunderhoof', 100_000, 40]) // penny coins
    expect([b.spinCap, b.sessions]).toEqual([a.spinCap, a.sessions])
    expect(a.seed).not.toBe(b.seed)
    w.unmount()

    const again = open()
    expect([value(again, 'machine'), value(again, 'compare')]).toEqual(['big-lulu', 'thunderhoof'])
    await again.find('[data-test="machine"]').setValue('thunderhoof') // now it would face itself
    expect(value(again, 'compare')).toBe('')
  })
})
