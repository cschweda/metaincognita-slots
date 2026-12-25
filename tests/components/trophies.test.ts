// @vitest-environment happy-dom
import { readdirSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppPassportStamp from '../../app/components/AppPassportStamp.vue'
import AppTrophySpin from '../../app/components/AppTrophySpin.vue'
import AppTrophyToast from '../../app/components/AppTrophyToast.vue'
import Trophies from '../../app/pages/trophies.vue'
import { FLOOR } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'
import { TROPHY_KEY, useTrophyStore } from '../../app/stores/trophies'
import { LESSONS, TROPHIES } from '../../app/utils/trophies'

const stubs = { AppTrophyCup: true, AppTrophySpin: true, AppPassportStamp: true, Transition: false }
enableAutoUnmount(afterEach)

describe('trophies', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    setActivePinia(createPinia())
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('knows every lesson page there is', () => {
    const pages = readdirSync('app/pages/learn').map(f => f.replace('.vue', '')).filter(f => f !== 'index' && f !== 'glossary')
    expect([...LESSONS].sort()).toEqual(pages.map(p => `/learn/${p}`).sort())
  })

  it('can all be earned, and the last one comes by itself', () => {
    const t = useTrophyStore()
    for (const d of FLOOR) t.stamp(d.id)
    for (const l of LESSONS) t.read(l)
    for (const d of FLOOR) t.guess(d.id, 80, 90)
    for (const id of ['tour', 'xray', 'par', 'story', 'short-pay', 'lab', 'beads', 'night-owl']) t.earn(id)
    expect(t.earned).not.toContain('legend')
    t.earn('compare')
    expect([...t.earned].sort()).toEqual(TROPHIES.map(x => x.id).sort())
  })

  it('counts each once, ignores what it does not know, and lasts through a reload and a new session', () => {
    const t = useTrophyStore()
    t.stamp('big-lulu')
    t.stamp('big-lulu')
    t.stamp('no-such-machine')
    t.earn('nonsense')
    expect([t.stamps, t.earned]).toEqual([['big-lulu'], ['first-pull', 'lulu']])
    useSlotsStore().resetSession()
    setActivePinia(createPinia())
    expect([useTrophyStore().stamps, useTrophyStore().earned, useTrophyStore().waiting]).toEqual([['big-lulu'], ['first-pull', 'lulu'], []])
  })

  it('survives a damaged save', () => {
    for (const bad of ['nope', 'null', '{"stamps":7,"earned":["xray","hack"]}']) {
      localStorage.setItem(TROPHY_KEY, bad)
      setActivePinia(createPinia())
      expect(useTrophyStore().stamps).toEqual([])
      expect(useTrophyStore().earned.every(id => TROPHIES.some(t => t.id === id))).toBe(true)
    }
  })

  it('pops up only when the reels stop, then goes away', async () => {
    const store = useSlotsStore()
    store.startSession(1_000_000)
    store.selectMachine('big-lulu')
    const w = mount(AppTrophyToast, { global: { stubs } })
    store.spinOnce()
    await w.vm.$nextTick()
    expect(useTrophyStore().stamps).toEqual([])
    store.revealDone()
    await vi.advanceTimersByTimeAsync(10)
    expect(w.find('[data-test="trophy-toast"]').text()).toContain('2 trophies unlocked')
    expect(w.text()).toContain('First Pull, Lulu\'s Guest')
    await vi.advanceTimersByTimeAsync(6000)
    expect(w.find('[data-test="trophy-toast"]').exists()).toBe(false)
  })

  it('credits machines played before there were trophies, and a session that starts again', async () => {
    const store = useSlotsStore()
    store.startSession(1_000_000)
    store.selectMachine('sevens-ablaze')
    store.spinOnce()
    store.revealDone()
    const w = mount(AppTrophyToast, { global: { stubs } })
    expect(useTrophyStore().stamps).toEqual(['sevens-ablaze'])
    store.startSession(1_000_000)
    store.selectMachine('canal-royale')
    await w.vm.$nextTick()
    store.spinOnce()
    store.revealDone()
    await w.vm.$nextTick()
    expect(useTrophyStore().stamps).toEqual(['sevens-ablaze', 'canal-royale'])
  })

  it('spins once per click, and can be spun again once it stops', async () => {
    const w = mount(AppTrophySpin, { props: { tier: 'gold', name: 'Professor', earned: true }, global: { stubs: { AppTrophyCup: true } } })
    const button = w.find('button')
    expect(button.attributes('aria-label')).toBe('Spin the Professor trophy')
    expect(w.find('.back').attributes('back')).toBe('777')
    await button.trigger('click')
    expect(button.classes()).toContain('is-spinning')
    await w.find('.spark').trigger('animationend')
    expect(button.classes()).toContain('is-spinning')
    await w.find('.cup').trigger('animationend')
    expect(button.classes()).not.toContain('is-spinning')
    await button.trigger('click')
    expect(button.classes()).toContain('is-spinning')
  })

  it('turns a stamp over to show its era, with ink only if you have it', async () => {
    const make = (stamped: boolean) => mount(AppPassportStamp, { props: { name: 'Big Lulu', era: 'vintage', stamped, art: 'x.svg' } })
    const [mine, empty] = [make(true), make(false)]
    expect([mine.find('.back').text(), empty.find('.back').text()]).toEqual(['vintage', 'Not yet stamped'])
    expect([mine.find('img').exists(), empty.find('img').exists()]).toEqual([true, false])
    await mine.find('button').trigger('click')
    await empty.find('button').trigger('click')
    expect([mine.findAll('.drop').length, empty.findAll('.drop').length]).toEqual([10, 0])
    await mine.find('.disc').trigger('animationend')
    expect(mine.find('button').classes()).not.toContain('is-moving')
  })

  it('has a blank back and no sparkles until it is earned', async () => {
    const w = mount(AppTrophySpin, { props: { tier: 'gold', name: 'Professor', earned: false }, global: { stubs: { AppTrophyCup: true } } })
    expect(w.find('.back').attributes('back')).toBe('?')
    await w.find('button').trigger('click')
    expect(w.findAll('.spark')).toHaveLength(0)
  })

  it('shows the shelf, and clears it only after asking', async () => {
    const t = useTrophyStore()
    t.stamp('big-lulu')
    const w = mount(Trophies, { global: { stubs } })
    expect(w.findAll('[data-test="stamp"].is-stamped')).toHaveLength(1)
    expect(w.findAll('[data-test="stamp"]')).toHaveLength(FLOOR.length)
    expect(w.findAll('[data-test="trophy"].is-earned')).toHaveLength(2)
    await w.find('[data-test="trophies-clear"]').trigger('click')
    expect(t.stamps).toHaveLength(1)
    await w.find('[data-test="trophies-clear-yes"]').trigger('click')
    expect([t.stamps, t.earned, localStorage.getItem(TROPHY_KEY)]).toEqual([[], [], null])
  })
})
