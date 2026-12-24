// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import GuessPayback from '../../app/components/game/GuessPayback.vue'
import Trophies from '../../app/pages/trophies.vue'
import { useTour } from '../../app/composables/useTour'
import { FLOOR } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'
import { TROPHY_KEY, useTrophyStore } from '../../app/stores/trophies'

enableAutoUnmount(afterEach)
function play(id: string, spins: number) {
  const store = useSlotsStore()
  store.startSession(10_000_000)
  store.selectMachine(id)
  let paid = 0
  while (paid < spins) {
    store.spinOnce()
    if (store.lastOutcome!.coinsIn > 0) paid++
    store.revealDone()
  }
  return store
}

describe('guess the payback', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    useTour().stop()
  })

  it('opens after 25 spins, takes one guess, and shows the real answer', async () => {
    const store = play('diamond-doubler', 24)
    const w = mount(GuessPayback)
    expect(w.text()).toContain('Play 1 more spin, then you can guess')
    store.spinOnce()
    await w.vm.$nextTick()
    expect(w.find('input').exists()).toBe(false) // still turning
    store.revealDone()
    await w.vm.$nextTick()
    expect(w.text()).not.toContain('94.74')
    await w.find('input').setValue('94')
    await w.find('[data-test="guess-lock"]').trigger('click')
    await flushPromises()
    expect(w.text()).toContain('Very close!')
    expect(w.text()).toContain('$94.74')
    expect(w.findAll('.hist li')).toHaveLength(9)
    expect(w.findAll('.hist .is-hit')).toHaveLength(1)
    const t = useTrophyStore()
    t.guess('diamond-doubler', 60, 94.74)
    expect(t.answers['diamond-doubler']).toEqual({ guess: 94, real: 94.74 })
    expect(t.earned).toContain('guess')
  })

  it('keeps the answer you guessed at, and says when the bet has changed it', async () => {
    const store = play('wonder-wheel', 1)
    useTrophyStore().guess('wonder-wheel', 75, 92.49)
    const w = mount(GuessPayback)
    await flushPromises()
    expect(w.text()).not.toContain('Right now')
    store.setBet(1)
    await flushPromises()
    expect(w.text()).toContain('at $0.25 a spin, it\'s $70.53')
    expect(w.text()).toContain('$92.49')
  })

  it('goes straight to the answer once you have seen it', async () => {
    play('big-lulu', 1)
    const t = useTrophyStore()
    t.sawAnswer('big-lulu')
    t.guess('big-lulu', 86, 86.17)
    const w = mount(GuessPayback)
    await flushPromises()
    expect(w.text()).toContain('already seen the answer')
    expect(w.text()).toContain('$86.17')
    expect(t.answers).toEqual({ 'big-lulu': null })
    expect(t.earned).not.toContain('guess')
  })

  it('keeps the answers through a reload, drops damaged ones, and lists the guesses', () => {
    const t = useTrophyStore()
    t.guess('thunderhoof', 75, 91.55)
    t.sawAnswer('big-lulu')
    t.sawAnswer(null)
    t.sawAnswer('no-such-machine')
    setActivePinia(createPinia())
    expect(useTrophyStore().answers).toEqual({ 'thunderhoof': { guess: 75, real: 91.55 }, 'big-lulu': null })
    const w = mount(Trophies, { global: { stubs: { AppTrophyCup: true } } })
    expect(w.findAll('[data-test="guess-row"]').map(r => r.text())).toEqual([expect.stringContaining('You said $75. It\'s $91.55, so you were off by $16.55.')])
    localStorage.setItem(TROPHY_KEY, JSON.stringify({ answers: { 'thunderhoof': { guess: 9999, real: 1 }, 'big-lulu': 'x', '__proto__': null, 'hack': null, 'canal-royale': { guess: 80, real: 92.46 } } }))
    setActivePinia(createPinia())
    expect(useTrophyStore().answers).toEqual({ 'canal-royale': { guess: 80, real: 92.46 } })
  })

  it('gives the gold trophy for seeing every answer, guessed or not', () => {
    const t = useTrophyStore()
    for (const d of FLOOR.slice(1)) t.sawAnswer(d.id)
    expect(t.earned).not.toContain('answers')
    t.guess(FLOOR[0]!.id, 80, 90)
    expect(t.earned).toEqual(expect.arrayContaining(['answers', 'guess']))
    t.clearAll()
    expect(t.answers).toEqual({})
  })
})
