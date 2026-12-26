// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DefaultLayout from '../../app/layouts/default.vue'

const stubs = {
  UIcon: true,
  AppSoundToggle: true,
  NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
  AppHubLink: { template: '<a data-test="hub-link" href="https://metaincognita.com/#casino-table-games">METAINCOGNITA</a>' }
}

// `useRoute` is a Nuxt auto-import, so it is a free identifier here; a global
// read resolves it even under ESM strict mode.
function mountAt(path: string) {
  vi.stubGlobal('useRoute', () => ({ path }))
  return mount(DefaultLayout, { global: { stubs } })
}

enableAutoUnmount(afterEach) // a page left mounted keeps listening for clicks

describe('default layout', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // The whole point of the feature: there is no route you can get stranded on.
  it.each([
    ['the floor', '/'],
    ['a cabinet', '/game'],
    ['the sim lab', '/sim-lab'],
    ['a learn page', '/learn/glossary'],
    ['history', '/history']
  ])('shows the hub exit on %s', (_where, path) => {
    expect(mountAt(path).find('[data-test="hub-link"]').exists()).toBe(true)
  })

  it('leaves "Floor" meaning this app\'s machine index — hidden on the floor, shown in a cabinet', () => {
    // Guards the collision the design turns on: the hub exit must not have
    // become a second "Floor", and must not have displaced the first one.
    const top = (path: string) => mountAt(path).find('nav[aria-label="App"]').text()
    expect(top('/')).not.toMatch(/Floor/)
    expect(top('/game')).toMatch(/Floor/)
  })

  it('has the floor first in the bottom bar, on every page', () => {
    for (const path of ['/', '/game', '/trophies']) expect(mountAt(path).find('nav[aria-label="Pages"]').text()).toMatch(/^Floor/)
  })

  it('keeps hidden text inside the scrolling area, so the bottom bar stays put', () => {
    expect(mountAt('/sim-lab').get('main').classes()).toContain('relative')
  })

  it('keeps asking for sound until the browser allows it: a scroll on a phone is refused', () => {
    let allowed = false
    let asked = 0
    const param = () => ({ value: 0, setTargetAtTime() {} })
    const node = (extra = {}) => ({ connect: (n: unknown) => n, ...extra })
    vi.stubGlobal('fetch', async () => ({ ok: false }))
    vi.stubGlobal('AudioContext', class {
      state = 'suspended'
      currentTime = 0
      destination = {}
      createGain = () => node({ gain: param() })
      createDynamicsCompressor = () => node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() })
      createWaveShaper = () => node({ curve: null })
      resume = () => {
        asked++
        if (allowed) this.state = 'running'
      }
    })
    const w = mountAt('/learn')
    window.dispatchEvent(new Event('pointerdown')) // a finger going down to scroll
    expect(asked).toBe(1)
    allowed = true
    window.dispatchEvent(new Event('pointerup')) // a real tap
    expect(asked).toBe(2)
    window.dispatchEvent(new Event('click'))
    window.dispatchEvent(new Event('click'))
    expect(asked).toBe(2) // playing now, so it stops asking
    w.unmount()
  })

  it('carries the version string and the play-money disclaimer in the bottom bar', async () => {
    const { version } = await import('../../package.json')
    const w = mountAt('/')
    expect(w.find('[data-test="app-version"]').text()).toBe(`v${version}`)
    expect(w.find('[data-test="play-money"]').text()).toMatch(/fictitious/i)
  })
})
