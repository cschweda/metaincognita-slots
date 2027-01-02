// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import XrayContent from '../../app/components/game/XrayContent.vue'
import { lastReelOdds } from '../../app/engine/lastReel'
import { useSlotsStore } from '../../app/stores/slots'

const stubs = { UIcon: true, LazyGameXrayParkedPanel: true }

describe('XrayContent', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('renders the X-ray body with no settings.xray gate (usable in the peek drawer)', () => {
    const store = useSlotsStore()
    store.selectMachine('canal-royale')
    store.settings.xray = false // gate is OFF, content must still render
    const w = mount(XrayContent, { global: { stubs } })
    expect(w.find('[data-test="xray-content"]').exists()).toBe(true)
    expect(w.text()).toContain('Pays back 92.46% in the long run')
  })

  it('compares the session with the exact RTP at the CURRENT bet', () => {
    for (const [coins, rtp] of [[1, '70.53%'], [3, '92.49%']] as const) {
      setActivePinia(createPinia())
      const store = useSlotsStore()
      store.startSession(10_000_000)
      store.selectMachine('wonder-wheel')
      store.setBet(coins)
      for (let i = 0; i < 40; i++) {
        store.spinOnce()
        store.revealDone()
      }
      const w = mount(XrayContent, { global: { stubs } })
      expect(w.text()).toContain(`vs ${rtp}`)
      // settling onto the line is averaging, not the edge at work
      expect(w.text()).not.toContain('house edge doing its work')
    }
  })

  it('says why the last reel slowed down, and nothing when it didn\'t', async () => {
    const store = useSlotsStore()
    store.startSession(100_000_000)
    store.selectMachine('dragons-hoard')
    const w = mount(XrayContent, { global: { stubs } })
    const seen = new Set<boolean>()
    for (let i = 0; i < 400 && seen.size < 2; i++) {
      store.spinOnce()
      store.revealDone()
      await nextTick()
      const odds = lastReelOdds(store.currentDef!, store.lastOutcome!)
      const note = w.find('[data-test="xray-suspense"]')
      expect(note.exists()).toBe(odds !== null)
      if (odds !== null) expect(note.text()).toContain(`${odds.good} of its ${odds.of} stops`)
      seen.add(odds !== null)
    }
    expect(seen.size).toBe(2)
  })
})
