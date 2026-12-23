// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import GamePage from '../../app/pages/game.vue'
import { useSlotsStore } from '../../app/stores/slots'

describe('/game?m=<machine>', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.stubGlobal('navigateTo', vi.fn())
  })
  afterEach(() => vi.unstubAllGlobals())

  function open(m: string) {
    vi.stubGlobal('useRoute', () => ({ query: { m } }))
    const store = useSlotsStore()
    store.startSession(100_000)
    store.selectMachine('sevens-ablaze')
    shallowMount(GamePage)
    return store
  }

  it('opens the machine the link names, even from another one', () => {
    expect(open('stock-rush').currentMachineId).toBe('stock-rush')
  })

  it('an unknown name leaves you where you were', () => {
    expect(open('no-such-machine').currentMachineId).toBe('sevens-ablaze')
  })
})
