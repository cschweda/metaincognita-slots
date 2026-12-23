// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CabinetStage from '~/components/cabinet/CabinetStage.vue'

const NAV_AND_BARS = 124
const natural = { w: 1280, h: 800 }

async function scaleAt(w: number, h: number): Promise<number> {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(w)
  vi.stubGlobal('innerHeight', h)
  const stage = mount(CabinetStage, { props: { wide: natural, compact: { w: 480, h: 760 } } })
  await nextTick()
  const scale = Number(/scale\(([\d.]+)\)/.exec(stage.find('.cs-stage').attributes('style') ?? '')?.[1])
  stage.unmount()
  return scale
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('CabinetStage', () => {
  it('grows every cabinet past its natural size on a big screen, up to a limit', async () => {
    expect(await scaleAt(2560, 1400)).toBeGreaterThan(1.4)
    expect(await scaleAt(5120, 2880)).toBe(1.6)
  })

  it.each([[2560, 1400], [1440, 900], [1280, 1024], [1024, 1366]])('leaves background around the cabinet at %i by %i', async (w, h) => {
    const scale = await scaleAt(w, h)
    expect(natural.w * scale).toBeLessThan(w * 0.95)
    expect(natural.h * scale).toBeLessThan((h - NAV_AND_BARS) * 0.95)
  })

  it('uses the full width of a phone, where every pixel of text counts', async () => {
    expect(await scaleAt(390, 844)).toBeCloseTo(390 / 480, 5)
  })
})
