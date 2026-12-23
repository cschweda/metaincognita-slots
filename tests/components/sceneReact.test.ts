// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneReact from '../../app/components/cabinet/SceneReact.vue'

describe('the scene answers the reels', () => {
  const after = async (coinsIn: number, totalPayout: number) => {
    const w = mount(SceneReact, { props: { spinning: true, result: null } })
    expect(w.classes()).toContain('is-spinning')
    await w.setProps({ spinning: false, result: { coinsIn, totalPayout } })
    return w.classes().filter(c => c !== 'sr')
  }
  it('lights up when you are ahead, and dims when you are not', async () => {
    expect(await after(25, 80)).toEqual(['is-up'])
    expect(await after(25, 0)).toEqual(['is-down'])
  })
  it('is not fooled by a win smaller than the bet', async () => {
    expect(await after(25, 10)).toEqual(['is-down'])
  })
  it('stays calm when nothing was gained or lost', async () => {
    expect(await after(25, 25)).toEqual([])
    expect(await after(0, 0)).toEqual([])
  })
})
