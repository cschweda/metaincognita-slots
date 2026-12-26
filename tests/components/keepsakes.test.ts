// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppKeepsakes from '../../app/components/AppKeepsakes.vue'
import AppStorageNotice from '../../app/components/AppStorageNotice.vue'
import { useTrophyStore } from '../../app/stores/trophies'
import { readPostcard } from '../../app/utils/nightOut'
import { checkRoom, NEARLY, room, ROOM } from '../../app/utils/storageRoom'
import { keepsakesText } from '../../app/utils/trophyFile'

const card = (id: number) => readPostcard({ id, spins: 5, stops: [], betCents: 500, netCents: -100 })!
const fresh = () => {
  localStorage.clear()
  setActivePinia(createPinia())
  return useTrophyStore()
}
/** storage that holds something, and takes no more */
const refuse = (name: string) => vi.stubGlobal('localStorage', {
  length: 1,
  key: () => 'a',
  getItem: () => 'b',
  setItem: () => {
    throw new DOMException('refused', name)
  }
})
beforeEach(() => {
  fresh()
  room.value = 'fine'
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('a copy of the postcards', () => {
  it('comes back whole on another device', () => {
    const mine = useTrophyStore()
    mine.stamp('big-lulu')
    mine.guess('big-lulu', 90, 85.5)
    mine.keepPostcard(card(1))
    mine.keepPostcard(card(2))
    const text = keepsakesText(mine)
    const [stamps, earned, answers, postcards] = JSON.parse(JSON.stringify([mine.stamps, mine.earned, mine.answers, mine.postcards]))
    const other = fresh()
    expect(other.addFrom(text)).toEqual({ postcards: 2, stamps: 1, trophies: earned.length })
    expect([other.stamps, other.earned.toSorted(), other.answers, other.postcards]).toEqual([stamps, earned.toSorted(), answers, postcards])
  })

  it('only ever adds, and puts the cards in order', () => {
    const mine = useTrophyStore()
    mine.keepPostcard(card(1))
    mine.keepPostcard(card(3))
    const text = keepsakesText(mine)
    const other = fresh()
    other.stamp('canal-royale')
    other.keepPostcard(card(2))
    other.keepPostcard(card(3))
    expect(other.addFrom(text)!.postcards).toBe(1)
    expect(other.postcards.map(p => p.id)).toEqual([1, 2, 3])
    expect(other.stamps).toEqual(['canal-royale'])
    expect(other.addFrom(text)!.postcards).toBe(0)
  })

  it('turns away anything that is not one, and drops the parts that make no sense', async () => {
    const t = useTrophyStore()
    for (const junk of ['', 'hello', 'null', '[]', '{"app":"something-else","postcards":[]}']) expect(t.addFrom(junk)).toBeNull()
    expect(t.addFrom(JSON.stringify({ app: 'metaincognita-slots', stamps: ['nowhere'], earned: 7, postcards: ['x', card(4)] }))).toEqual({ postcards: 1, stamps: 0, trophies: 0 })

    const w = mount(AppKeepsakes)
    const input = w.find('[data-test="keep-file"]')
    Object.defineProperty(input.element, 'files', { value: [new File(['nope'], 'x.json')] })
    await input.trigger('change')
    await flushPromises()
    expect(w.find('[data-test="keep-said"]').text()).toContain('nothing changed')
    expect(t.postcards).toHaveLength(1)
  })
})

describe('running out of room', () => {
  it('warns when storage is nearly full, and again when a save is refused', async () => {
    const w = mount(AppStorageNotice)
    expect(w.find('[data-test="storage-room"]').exists()).toBe(false)
    localStorage.setItem('big', 'x'.repeat(ROOM * NEARLY + 1))
    checkRoom()
    await flushPromises()
    expect(w.text()).toContain('nearly full')
    await w.find('[data-test="storage-room-close"]').trigger('click')
    expect(w.find('[data-test="storage-room"]').exists()).toBe(false)

    refuse('QuotaExceededError')
    useTrophyStore().keepPostcard(card(9))
    await flushPromises()
    expect(w.text()).toContain('aren\'t being saved')
  })

  it('says nothing when storage is merely switched off', () => {
    refuse('SecurityError')
    useTrophyStore().keepPostcard(card(9))
    expect(room.value).toBe('fine')
  })
})
