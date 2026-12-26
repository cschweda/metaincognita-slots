// app/stores/trophies.ts
// The passport and the trophy shelf. Saved apart from the session, so starting
// over with fresh money doesn't take them away.
import { defineStore } from 'pinia'
import { FLOOR } from '~/machines'
import { followsFrom, GUESS_MAX, GUESS_MIN, LESSONS, TROPHIES } from '~/utils/trophies'
import type { Answers } from '~/utils/trophies'
import { readPostcard } from '~/utils/nightOut'
import type { Postcard } from '~/utils/nightOut'

export const TROPHY_KEY = 'slots-trophies'
/** Every postcard is kept. The limit is only there so the browser's storage can't fill up. */
export const POSTCARDS_KEPT = 1000

const known = (raw: unknown, allowed: readonly string[]): string[] =>
  Array.isArray(raw) ? allowed.filter(id => raw.includes(id)) : []

function knownAnswers(raw: unknown): Answers {
  const out: Answers = {}
  if (raw === null || typeof raw !== 'object') return out
  for (const { id } of FLOOR) {
    const a = (raw as Record<string, unknown>)[id]
    if (a === null) out[id] = null
    if (a === null || typeof a !== 'object') continue
    const { guess, real } = a as Record<string, unknown>
    if (typeof guess === 'number' && guess >= GUESS_MIN && guess <= GUESS_MAX && typeof real === 'number' && real > 0 && real < 1000) out[id] = { guess, real }
  }
  return out
}

function load(): { stamps: string[], lessons: string[], earned: string[], answers: Answers, postcards: Postcard[] } {
  try {
    const raw = JSON.parse(localStorage.getItem(TROPHY_KEY) ?? '{}') as Record<string, unknown> | null
    return {
      stamps: known(raw?.stamps, FLOOR.map(d => d.id)),
      lessons: known(raw?.lessons, LESSONS),
      earned: known(raw?.earned, TROPHIES.map(t => t.id)),
      answers: knownAnswers(raw?.answers),
      postcards: Array.isArray(raw?.postcards) ? raw.postcards.map(readPostcard).filter(p => p !== null).slice(-POSTCARDS_KEPT) : []
    }
  } catch {
    return { stamps: [], lessons: [], earned: [], answers: {}, postcards: [] }
  }
}

export const useTrophyStore = defineStore('trophies', {
  state: () => ({
    ...load(),
    /** earned, but not shown to the player yet */
    waiting: [] as string[]
  }),
  actions: {
    stamp(machineId: string) {
      if (this.stamps.includes(machineId) || !FLOOR.some(d => d.id === machineId)) return
      this.stamps.push(machineId)
      this.settle([])
    },
    read(path: string) {
      if (this.lessons.includes(path) || !LESSONS.includes(path)) return
      this.lessons.push(path)
      this.settle([])
    },
    /** One guess per machine, and none once you have seen the answer. Both figures are per $100 bet. */
    guess(machineId: string, guess: number, real: number) {
      if (this.answers[machineId] !== undefined || !FLOOR.some(d => d.id === machineId)) return
      this.answers[machineId] = { guess, real }
      this.settle([])
    },
    /** The payback was on screen, so there is nothing left to guess on this machine. */
    sawAnswer(machineId: string | null) {
      if (machineId === null || this.answers[machineId] !== undefined || !FLOOR.some(d => d.id === machineId)) return
      this.answers[machineId] = null
      this.settle([])
    },
    keepPostcard(card: Postcard) {
      this.postcards = [...this.postcards, card].slice(-POSTCARDS_KEPT)
      this.save()
    },
    /** What the worker found out about that night. */
    finishPostcard(id: number, found: Pick<Postcard, 'averageCents' | 'crowd'>) {
      const card = this.postcards.find(p => p.id === id)
      if (card === undefined) return
      Object.assign(card, found)
      this.save()
    },
    earn(id: string) {
      if (this.earned.includes(id) || !TROPHIES.some(t => t.id === id)) return
      this.settle([id])
    },
    settle(ids: string[]) {
      const fresh = [...new Set([...ids, ...followsFrom(this.stamps, this.lessons, [...this.earned, ...ids], this.answers)])]
        .filter(id => !this.earned.includes(id))
      this.earned.push(...fresh)
      this.waiting.push(...fresh)
      this.save()
    },
    /** Another tab saved: take what it has, or the next save here would undo it. */
    reload() {
      this.$patch(load())
    },
    clearAll() {
      this.stamps = []
      this.lessons = []
      this.earned = []
      this.answers = {}
      this.postcards = []
      this.waiting = []
      try {
        localStorage.removeItem(TROPHY_KEY)
      } catch { /* storage unavailable */ }
    },
    save() {
      try {
        localStorage.setItem(TROPHY_KEY, JSON.stringify({ stamps: this.stamps, lessons: this.lessons, earned: this.earned, answers: this.answers, postcards: this.postcards }))
      } catch { /* storage unavailable: they last until the page closes */ }
    }
  }
})
