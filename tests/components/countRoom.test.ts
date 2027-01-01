// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import type { SimRunParams } from '../../app/composables/useSimWorker'
import { createSimLabRun } from '../../app/engine/sessions'
import type { SimLabResult } from '../../app/engine/sessions'
import { FLOOR } from '../../app/machines'
import CountRoom from '../../app/pages/sim-lab.vue'
import { useTrophyStore } from '../../app/stores/trophies'
import { crowdOf } from '../../app/utils/crowd'

const ran: SimRunParams[] = []
// the real simulation, without the worker that carries it in a browser
vi.mock('../../app/composables/useSimWorker', async () => {
  const { ref, shallowRef } = await import('vue')
  return {
    useSimWorker: () => {
      const result = shallowRef<SimLabResult | null>(null)
      return {
        running: ref(false), completed: ref(0), total: ref(0), error: ref(null), result, cancel: () => {},
        run: (p: SimRunParams) => {
          ran.push(p)
          const sim = createSimLabRun(FLOOR.find(m => m.id === p.machineId)!, p)
          sim.runBatch(p.sessions)
          result.value = sim.result()
        }
      }
    }
  }
})

const stubs = {
  NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
  UButton: { template: '<button v-bind="$attrs"><slot /></button>' }, UModal: true, UIcon: true
}
const open = async () => {
  const w = mount(CountRoom, { global: { stubs } })
  await settle()
  return w
}
const settle = async () => {
  vi.advanceTimersByTime(1000)
  await nextTick()
  await nextTick()
}
const said = (w: Awaited<ReturnType<typeof open>>): string => w.text().replace(/\s+/g, ' ')

describe('the count room', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    setActivePinia(createPinia())
    ran.length = 0
  })
  afterEach(() => vi.useRealTimers())

  it('shares a crowd of 1,000 out so that it always adds up', () => {
    const r = (riskOfRuin: number, pctAhead: number, sessions = 10_000) => crowdOf({ riskOfRuin, pctAhead, sessions } as SimLabResult)
    expect(r(0.7074, 0.2)).toEqual([707, 93, 200])
    expect(r(1, 0)).toEqual([1000, 0, 0])
    expect(r(0, 0)).toEqual([0, 1000, 0])
    expect(r(0.3335, 0.6665).reduce((a, b) => a + b)).toBe(1000)
    expect(r(0.5, 0.25, 8)).toEqual([4, 2, 2]) // a small crowd is itself
  })

  it('opens with 1,000 people already played, without giving a trophy for it', async () => {
    const w = await open()
    expect(ran).toHaveLength(1)
    expect(ran[0]!.sessions).toBe(1000)
    const bust = crowdOf(createResult(ran[0]!))[0]
    expect(w.get('[data-test="crowd-title"]').text()).toBe(`Wonder Wheel: ${bust} of 1,000 ran out of money`)
    expect(useTrophyStore().earned).not.toContain('lab')
  })

  it('plays again when you change the sentence, and when you ask for other people', async () => {
    const w = await open()
    await w.get('[data-test="machine"]').setValue('diamond-doubler')
    await settle()
    expect(ran.at(-1)!.machineId).toBe('diamond-doubler')
    expect(said(w)).toContain('Diamond Doubler:')
    expect(useTrophyStore().earned).toContain('lab')
    const before = ran.at(-1)!.seed
    await w.get('[data-test="run"]').trigger('click')
    expect(ran.at(-1)!.seed).not.toBe(before)
  })

  it('puts a second machine beside the first', async () => {
    const w = await open()
    await w.get('[data-test="compare"]').setValue('sugar-town')
    await settle()
    expect(w.findAll('[data-test="crowd-title"]')).toHaveLength(2)
    expect(useTrophyStore().earned).toContain('compare')
  })

  it('waits to be asked before a huge run', async () => {
    const w = await open()
    await w.get('[data-test="cap"]').setValue('1000000')
    await settle()
    expect(ran).toHaveLength(1)
    expect(said(w)).toContain('That’s a lot of spins')
  })

  it('speaks plainly outside the fold', async () => {
    const w = await open()
    const el = w.element.cloneNode(true) as Element
    el.querySelectorAll('details').forEach(d => d.remove())
    expect((el.textContent ?? '').match(/\b(RTP|variance|sessions?|bankrolls?|bust\w*|cap|simulat\w*|ruin|drawdown|median|mean|edge|empirical)\b/gi) ?? []).toEqual([])
  })
})

function createResult(p: SimRunParams): SimLabResult {
  const sim = createSimLabRun(FLOOR.find(m => m.id === p.machineId)!, p)
  sim.runBatch(p.sessions)
  return sim.result()
}
