// @vitest-environment happy-dom
import { readdirSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppClearAll from '../../app/components/AppClearAll.vue'
import AppPassportStamp from '../../app/components/AppPassportStamp.vue'
import AppTrophySpin from '../../app/components/AppTrophySpin.vue'
import AppTrophyToast from '../../app/components/AppTrophyToast.vue'
import Trophies from '../../app/pages/trophies.vue'
import { FLOOR } from '../../app/machines'
import { STORAGE_KEY, useSlotsStore } from '../../app/stores/slots'
import { TROPHY_KEY, useTrophyStore } from '../../app/stores/trophies'
import { readPostcard } from '../../app/utils/nightOut'
import { LESSONS, TROPHIES } from '../../app/utils/trophies'

const stubs = { AppTrophyCup: true, AppTrophySpin: true, AppPassportStamp: true, AppClearAll: true, AppKeepsakes: true, Transition: false }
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
    const pages = readdirSync('app/pages/learn').filter(f => f.endsWith('.vue')).map(f => f.replace('.vue', '')).filter(f => f !== 'index' && f !== 'glossary')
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

  it('names the machine a stamp leads to, and shows art only if you have the stamp', () => {
    const make = (stamped: boolean) => mount(AppPassportStamp, { props: { name: 'Big Lulu', era: 'vintage', stamped, art: 'x.svg' } })
    const [mine, empty] = [make(true), make(false)]
    expect([mine.find('.back').text(), empty.find('.back').text()]).toEqual(['vintage', 'Play me'])
    expect([mine.find('img').exists(), empty.find('img').exists()]).toEqual([true, false])
    expect(empty.find('button').attributes('aria-label')).toBe('Big Lulu: not stamped yet. Play me')
  })

  it('takes you to the machine from any stamp, played or not, and keeps the saved session', async () => {
    const go = vi.fn()
    vi.stubGlobal('navigateTo', go)
    const store = useSlotsStore()
    store.startSession(12_300)
    store.saveToLocalStorage()
    setActivePinia(createPinia())
    useTrophyStore().stamp('big-lulu')
    const w = mount(Trophies, { global: { stubs: { ...stubs, AppPassportStamp: false }, components: { AppPassportStamp } } })
    const stamps = w.findAll('[data-test="stamp-go"]')
    for (const id of ['big-lulu', 'canal-royale']) {
      await stamps[FLOOR.findIndex(d => d.id === id)]!.trigger('click')
      expect(useSlotsStore().currentMachineId).toBe(id)
      expect(go).toHaveBeenLastCalledWith('/game')
    }
    expect(useSlotsStore().bankrollCents).toBe(12_300)
    vi.unstubAllGlobals()
  })

  it('has a way back to the floor, apart from the button that clears the page', () => {
    useTrophyStore().stamp('big-lulu')
    const w = mount(Trophies, { global: { stubs } })
    expect(w.find('[data-test="back-to-floor"]').attributes('to')).toBe('/')
    expect(w.find('.foot app-clear-all-stub').exists()).toBe(false)
    expect(w.find('[data-test="wipe"] app-clear-all-stub').exists()).toBe(true)
  })

  it('has a blank back and no sparkles until it is earned', async () => {
    const w = mount(AppTrophySpin, { props: { tier: 'gold', name: 'Professor', earned: false }, global: { stubs: { AppTrophyCup: true } } })
    expect(w.find('.back').attributes('back')).toBe('?')
    await w.find('button').trigger('click')
    expect(w.findAll('.spark')).toHaveLength(0)
  })

  it('shows the shelf', () => {
    const t = useTrophyStore()
    t.stamp('big-lulu')
    const w = mount(Trophies, { global: { stubs } })
    expect(w.findAll('[data-test="stamp"].is-stamped')).toHaveLength(1)
    expect(w.findAll('[data-test="stamp"]')).toHaveLength(FLOOR.length)
    expect(w.findAll('[data-test="trophy"].is-earned')).toHaveLength(2)
  })

  const card = (id: number, netCents: number) => readPostcard({ id, spins: 5, stops: [], betCents: 500, netCents, goalCents: null, best: null, averageCents: null, crowd: null })!

  it('keeps every postcard, and adds the nights up', () => {
    const t = useTrophyStore()
    for (let i = 1; i <= 60; i++) t.keepPostcard(card(1_798_000_000_000 + i, i % 4 === 0 ? 5000 : -3000))
    setActivePinia(createPinia())
    expect(useTrophyStore().postcards).toHaveLength(60)
    const w = mount(Trophies, { global: { stubs } })
    expect(w.findAll('.cards li')).toHaveLength(60)
    expect(w.find('[data-test="nights-total"]').text()).toBe('You came home ahead from 15 of 60 nights. Altogether you\'re $600 down.')
  })

  it('takes in a postcard another tab wrote', () => {
    const here = useTrophyStore()
    here.keepPostcard(card(1, -100))
    setActivePinia(createPinia())
    useTrophyStore().keepPostcard(card(2, -100))
    here.reload()
    here.earn('beads')
    setActivePinia(createPinia())
    expect(useTrophyStore().postcards.map(c => c.id)).toEqual([1, 2])
  })

  it('clears everything only once the words are typed', async () => {
    const [store, t] = [useSlotsStore(), useTrophyStore()]
    store.startSession(12_300)
    store.saveToLocalStorage()
    t.stamp('big-lulu')
    t.keepPostcard(card(1, -100))
    const w = mount(AppClearAll, { global: { stubs: {
      UModal: { props: ['open'], template: '<div v-if="open"><slot name="body" /></div>' },
      UButton: { props: ['disabled'], template: '<button :disabled="disabled"><slot /></button>' }
    } } })
    await w.find('[data-test="clear-all"]').trigger('click')
    expect(w.text()).toContain('1 postcard')
    const go = () => w.find('[data-test="clear-all-confirm"]')
    for (const wrong of ['', 'clear', 'clear all']) {
      await w.find('[data-test="clear-all-phrase"]').setValue(wrong)
      expect(go().attributes('disabled')).toBeDefined()
      await w.find('form').trigger('submit')
      expect([t.postcards.length, store.bankrollCents]).toEqual([1, 12_300])
    }
    await w.find('[data-test="clear-all-phrase"]').setValue(' Clear all postcards ')
    expect(go().attributes('disabled')).toBeUndefined()
    await w.find('form').trigger('submit')
    expect([t.postcards, t.stamps, t.earned, store.phase]).toEqual([[], [], [], 'floor'])
    expect([localStorage.getItem(TROPHY_KEY), localStorage.getItem(STORAGE_KEY)]).toEqual([null, null])
  })
})
