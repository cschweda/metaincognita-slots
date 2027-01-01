// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import ChartFrame from '../../app/components/lab/ChartFrame.vue'
import LabStatCards from '../../app/components/lab/LabStatCards.vue'
import SurvivalCurve from '../../app/components/lab/SurvivalCurve.vue'
import EndHistogram from '../../app/components/lab/EndHistogram.vue'
import DrawdownHistogram from '../../app/components/lab/DrawdownHistogram.vue'
import SampleCurves from '../../app/components/lab/SampleCurves.vue'
import { PLAYING_AXIS, niceStep, plotX, spinAxis, tickMoney, ticksOver, ticksUpTo } from '../../app/utils/chartScale'
import { chartHelp } from '../../app/utils/chartHelp'
import type { ChartId } from '../../app/utils/chartHelp'
import type { SimLabResult } from '../../app/engine/sessions'

const result: SimLabResult = {
  machineId: 'diamond-doubler', sessions: 1000, startCredits: 200, bet: 1, spinCap: 500,
  riskOfRuin: 0.62, medianEnd: 0, meanEnd: 140, pctAhead: 0.21, avgSpins: 230, avgCoinIn: 230, meanEndSe: 4, avgMaxDrawdown: 160,
  empiricalRtp: 0.901, houseEdge: 0.099,
  survival: [{ spins: 0, fraction: 1 }, { spins: 250, fraction: 0.6 }, { spins: 500, fraction: 0.38 }],
  endHistogram: { binEdges: [0, 100, 200, 300], counts: [700, 200, 100], bustCount: 620, bustCounts: [620, 0, 0] },
  drawdownHistogram: { binEdges: [0, 100, 200], counts: [300, 700] },
  sampleTrajectories: [{ busted: true, spins: 125, points: [200, 100, 0] }, { busted: false, spins: 500, points: [200, 260] }]
}

describe('ChartFrame', () => {
  it('renders a titled, labelled svg', () => {
    const w = mount(ChartFrame, {
      props: { title: 'Survival', summary: 'curve decays to 38%', help: chartHelp('survival', result), x: spinAxis(500), y: PLAYING_AXIS, points: [], numbers: { head: [], rows: [] } },
      slots: { default: '<rect data-test="child" />' }
    })
    const svg = w.find('svg[role="img"]')
    expect(svg.attributes('aria-label')).toContain('Survival')
    expect(w.text()).toContain('curve decays to 38%') // sr-only summary present in DOM
    expect(w.find('[data-test="child"]').exists()).toBe(true)
  })
})

describe('LabStatCards', () => {
  it('shows the headline numbers', () => {
    const w = mount(LabStatCards, { props: { result } })
    expect(w.text()).toMatch(/62(\.0+)?%/) // risk of ruin
    expect(w.text()).toMatch(/21(\.0+)?%/) // % ahead
    expect(w.text().toLowerCase()).toContain('ran out of money')
  })
})

describe('SurvivalCurve', () => {
  it('plots a polyline and labels the final survival rate', () => {
    const w = mount(SurvivalCurve, { props: { result } })
    expect(w.find('polyline').exists()).toBe(true)
    const pts = w.find('polyline').attributes('points')!.trim().split(/\s+/)
    expect(pts.length).toBe(result.survival.length) // one point per survival sample
    expect(w.find('svg[role="img"]').attributes('aria-label')).toMatch(/of players still had money/i)
  })
})

describe('EndHistogram', () => {
  it('draws one bar per bin and colours only the busted part of it', () => {
    const w = mount(EndHistogram, { props: { result } })
    expect(w.findAll('[data-test="end-bar"]').length).toBe(result.endHistogram.counts.length)
    // 700 sessions share the lowest bar; the 80 that survived are not painted as busts
    const bust = w.findAll('[data-test="bust-bar"]')
    expect(bust).toHaveLength(1)
    const whole = Number(w.find('[data-test="end-bar"]').attributes('height'))
    expect(Number(bust[0]!.attributes('height')) / whole).toBeCloseTo(620 / 700, 6)
    expect(w.find('svg[role="img"]').attributes('aria-label')).toMatch(/620/) // bustCount surfaced in summary
  })

  it('overlays the model expected end and the measured mean when provided', () => {
    const w = mount(EndHistogram, { props: { result, expectedEndCredits: 60 } })
    const model = w.find('[data-test="model-end"]')
    const mean = w.find('[data-test="mean-end"]')
    expect(model.exists()).toBe(true)
    expect(mean.exists()).toBe(true)
    // linear map over [0, 300] credits across the plot
    expect(Number(model.attributes('x1'))).toBeCloseTo(plotX(60 / 300), 3)
    expect(Number(mean.attributes('x1'))).toBeCloseTo(plotX(140 / 300), 3)
    expect(w.find('svg[role="img"]').attributes('aria-label')).toMatch(/model|expected/i)
  })

  it('draws no markers when the model end is absent', () => {
    const w = mount(EndHistogram, { props: { result } })
    expect(w.find('[data-test="model-end"]').exists()).toBe(false)
    expect(w.find('[data-test="mean-end"]').exists()).toBe(false)
  })
})

describe('DrawdownHistogram', () => {
  it('draws one rect per bin', () => {
    const w = mount(DrawdownHistogram, { props: { result } })
    expect(w.findAll('rect').length).toBe(result.drawdownHistogram.counts.length)
  })
})

describe('SampleCurves', () => {
  it('a session that busts a quarter of the way in stops a quarter of the way across', () => {
    const w = mount(SampleCurves, { props: { result } })
    const lastX = (i: number) => Number(w.findAll('polyline')[i]!.attributes('points')!.split(' ').at(-1)!.split(',')[0])
    expect(lastX(0)).toBeCloseTo(plotX(0.25), 1)
    expect(lastX(1)).toBeCloseTo(plotX(1), 1)
    expect(w.text()).toContain('not the real mix')
  })

  it('draws one polyline per sample trajectory, colored by fate', () => {
    const w = mount(SampleCurves, { props: { result } })
    const lines = w.findAll('polyline')
    expect(lines.length).toBe(result.sampleTrajectories.length)
    // busted curves rose, survived curves emerald
    expect(lines.some(l => l.attributes('stroke') === '#fb7185')).toBe(true)
    expect(lines.some(l => l.attributes('stroke') === '#34d399')).toBe(true)
  })
})

describe('How do I read this?', () => {
  const stubs = {
    UModal: { props: ['open', 'title', 'description'], template: '<div v-if="open"><h2>{{ title }}</h2><p>{{ description }}</p><slot name="body" /></div>' },
    UButton: { template: '<button v-bind="$attrs"><slot /></button>' }
  }
  const charts: [ChartId, Component][] = [
    ['survival', SurvivalCurve], ['ending', EndHistogram], ['samples', SampleCurves], ['drawdown', DrawdownHistogram]
  ]
  it.each(charts)('%s opens its own explanation', async (id, chart) => {
    const w = mount(chart, { props: { result }, global: { stubs } })
    expect(w.find('[data-test="chart-help-body"]').exists()).toBe(false)
    await w.find('[data-test="chart-help"]').trigger('click')
    const help = chartHelp(id, result)
    expect(w.text()).toContain(help.question)
    for (const t of [help.across, help.up, help.yourRun, help.mixUp]) expect(w.find('[data-test="chart-help-body"]').text()).toContain(t)
  })

  it('uses the numbers of the run', () => {
    expect(chartHelp('ending', result).yourRun).toContain('620 of 1,000 pretend players went bust')
    expect(chartHelp('survival', result).yourRun).toContain('38.0% of them made it to spin 500. The other 62.0% went bust')
    expect(chartHelp('ending', result).mixUp).toContain('counted once')
  })

  it('mentions the bust pile on the drawdown graph only when somebody went bust', () => {
    const none = { ...result, endHistogram: { ...result.endHistogram, bustCount: 0 } }
    expect(chartHelp('drawdown', result).yourRun).toContain('without ever getting ahead')
    expect(chartHelp('drawdown', none).yourRun).not.toContain('without ever getting ahead')
  })
})

describe('Money labels under the bar graphs', () => {
  it('marks the starting money, unless it is off the end of the graph', () => {
    const w = mount(EndHistogram, { props: { result } })
    expect(w.find('[data-test="axis-start"]').text()).toMatch(/^started with \$/)
    expect(Number(w.find('[data-test="axis-start"]').attributes('x'))).toBeCloseTo(plotX(200 / 300), 3)
    const off = mount(EndHistogram, { props: { result: { ...result, startCredits: 400 } } })
    expect(off.find('[data-test="axis-start"]').exists()).toBe(false)
  })
})

describe('Reading values off a graph', () => {
  const reader = '[data-test="chart-reader"]'
  const readout = '[data-test="chart-readout"]'
  const said = (w: ReturnType<typeof mount>): string => w.find(readout).text().replace(/\s+/g, ' ')

  it('shows nothing until you point, then the nearest value, then nothing again', async () => {
    const w = mount(SurvivalCurve, { props: { result } })
    expect(w.find(readout).exists()).toBe(false)
    const el = w.find(reader)
    el.element.getBoundingClientRect = () => ({ left: 100, width: 640 }) as DOMRect // twice life size
    await el.trigger('pointermove', { clientX: 100 + 2 * (plotX(0.5) + 5) })
    expect(said(w)).toBe('At spin 25060.0% still playing600 of 1,000 players400 out of money by then')
    await el.trigger('pointerleave', { pointerType: 'mouse' })
    expect(w.find(readout).exists()).toBe(false)
  })

  it('walks with the arrow keys and says each value aloud', async () => {
    const w = mount(EndHistogram, { props: { result } })
    const el = w.find(reader)
    await el.trigger('focus')
    expect(said(w)).toContain('Left with $0 to $99')
    expect(said(w)).toContain('700 players (70.0%)')
    expect(said(w)).toContain('620 went bust')
    expect(said(w)).toContain('80 could still bet')
    await el.trigger('keydown', { key: 'ArrowRight' })
    expect(el.attributes('aria-valuetext')).toBe('Left with $100 to $199: 200 players (20.0%)')
    await el.trigger('keydown', { key: 'End' })
    await el.trigger('keydown', { key: 'ArrowRight' })
    expect(el.attributes('aria-valuenow')).toBe('2') // stops at the last bar
    await el.trigger('pointerleave', { pointerType: 'mouse' })
    expect(w.find(readout).exists()).toBe(true) // a passing mouse leaves it alone
    await el.trigger('keydown', { key: 'Escape' })
    expect(w.find(readout).exists()).toBe(false)
  })

  it('lists every sample player, richest first, and when they ran out', async () => {
    const w = mount(SampleCurves, { props: { result } })
    await w.find(reader).trigger('keydown', { key: 'End' })
    expect(said(w)).toBe('Around spin 500$260 player 2$0 player 1, out at spin 125')
  })

  it('says what the last bar holds when it also takes the lucky few', () => {
    const lucky = { ...result, endHistogram: { ...result.endHistogram, beyond: 90_000 } }
    const w = mount(EndHistogram, { props: { result: lucky } })
    expect(w.find('[data-test="chart-note"]').text()).toBe('The last bar is everyone who left with $200 or more. The luckiest player left with $90,000.')
    expect(chartHelp('ending', lucky).across).toContain('up to $90,000')
    expect(mount(EndHistogram, { props: { result } }).find('[data-test="chart-note"]').exists()).toBe(false)
  })

  it('numbers both axes', () => {
    const w = mount(EndHistogram, { props: { result } })
    expect(w.findAll('[data-test="tick-x"]').map(t => t.text())).toEqual(['$0', '$100', '$200', '$300'])
    expect(w.findAll('[data-test="tick-y"]').map(t => t.text())).toEqual(['0%', '20%', '40%', '60%', '80%'])
  })

  it('does not call one player in ten thousand 0.0%', () => {
    const rare = { ...result, sessions: 10_000, endHistogram: { ...result.endHistogram, counts: [9799, 200, 1] } }
    const w = mount(EndHistogram, { props: { result: rare } })
    return w.find(reader).trigger('keydown', { key: 'End' }).then(() => expect(said(w)).toContain('1 player (under 0.1%)'))
  })

  it('keeps the steps round', () => {
    expect([0.3, 1, 1.2, 3, 7, 12, 21, 130].map(niceStep)).toEqual([0.5, 1, 2, 5, 10, 20, 25, 200])
    expect(ticksUpTo(500, 5)).toEqual([0, 100, 200, 300, 400, 500])
    expect(ticksUpTo(1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1])
    expect(ticksOver(63)).toEqual([0, 20, 40, 60, 80])
    expect([0, 2550, 100_000, 1_250_000, 100_000_000].map(tickMoney)).toEqual(['$0', '$25.50', '$1,000', '$12.5k', '$1M'])
  })
})
