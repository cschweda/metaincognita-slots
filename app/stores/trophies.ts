// app/stores/trophies.ts
// The passport and the trophy shelf. Saved apart from the session, so starting
// over with fresh money doesn't take them away.
import { defineStore } from 'pinia'
import { FLOOR } from '~/machines'
import { followsFrom, GUESS_MAX, GUESS_MIN, LESSONS, TROPHIES } from '~/utils/trophies'
import type { Answers } from '~/utils/trophies'
import { readPostcard } from '~/utils/nightOut'
import type { Postcard } from '~/utils/nightOut'
import { checkRoom, saveRefused } from '~/utils/storageRoom'
import { readKeepsakes } from '~/utils/trophyFile'
import type { Keepsakes } from '~/utils/trophyFile'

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

/** Only what checks out: a save can be old. */
function sound(raw: Record<string, unknown> | null): Keepsakes {
  return {
    stamps: known(raw?.stamps, FLOOR.map(d => d.id)),
    lessons: known(raw?.lessons, LESSONS),
    earned: known(raw?.earned, TROPHIES.map(t => t.id)),
    answers: knownAnswers(raw?.answers),
    postcards: Array.isArray(raw?.postcards) ? raw.postcards.map(readPostcard).filter(p => p !== null).slice(-POSTCARDS_KEPT) : []
  }
}

function load(): Keepsakes {
  try {
    return sound(JSON.parse(localStorage.getItem(TROPHY_KEY) ?? '{}') as Record<string, unknown> | null)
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
      // the same night again: only if more was played since, as when the page to it didn't load
      const before = this.postcards.find(p => p.id === card.id)
      if (before !== undefined && before.spins >= card.spins) return
      this.postcards = [...this.postcards.filter(p => p !== before), card].slice(-POSTCARDS_KEPT)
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
      Object.assign(this, load()) // not $patch: that merges, and would keep what the other tab cleared
    },
    /** Add what a saved copy holds to what is here. How much was new, or null if it isn't a copy. */
    addFrom(text: string): { postcards: number, stamps: number, trophies: number } | null {
      const raw = readKeepsakes(text)
      if (raw === null) return null
      const theirs = sound(raw)
      const before = { postcards: this.postcards.length, stamps: this.stamps.length, trophies: this.earned.length }
      const both = (mine: string[], more: string[]): string[] => [...new Set([...mine, ...more])]
      this.stamps = both(this.stamps, theirs.stamps)
      this.lessons = both(this.lessons, theirs.lessons)
      this.earned = both(this.earned, theirs.earned)
      this.answers = { ...theirs.answers, ...this.answers }
      // a card of your own is never pushed out to make room, whatever the file holds
      const here = new Set(this.postcards.map(p => p.id))
      const tomorrow = Date.now() + 86_400_000
      const fresh = (Array.isArray(raw.postcards) ? raw.postcards.map(readPostcard) : []).filter((p): p is Postcard => {
        if (p === null || here.has(p.id) || p.id > tomorrow) return false
        here.add(p.id)
        return true
      }).sort((a, b) => b.id - a.id).slice(0, Math.max(0, POSTCARDS_KEPT - this.postcards.length))
      this.postcards = [...this.postcards, ...fresh].sort((a, b) => a.id - b.id)
      this.settle([]) // the two together may finish a set
      return { postcards: this.postcards.length - before.postcards, stamps: this.stamps.length - before.stamps, trophies: this.earned.length - before.trophies }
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
        checkRoom()
      } catch { /* storage unavailable */ }
    },
    save() {
      try {
        localStorage.setItem(TROPHY_KEY, JSON.stringify({ stamps: this.stamps, lessons: this.lessons, earned: this.earned, answers: this.answers, postcards: this.postcards }))
        checkRoom()
      } catch (e) { // they last until the page closes
        saveRefused(e)
      }
    }
  }
})
