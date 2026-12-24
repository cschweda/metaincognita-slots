// app/stores/trophies.ts
// The passport and the trophy shelf. Saved apart from the session, so starting
// over with fresh money doesn't take them away.
import { defineStore } from 'pinia'
import { FLOOR } from '~/machines'
import { followsFrom, LESSONS, TROPHIES } from '~/utils/trophies'

export const TROPHY_KEY = 'slots-trophies'

const known = (raw: unknown, allowed: readonly string[]): string[] =>
  Array.isArray(raw) ? allowed.filter(id => raw.includes(id)) : []

function load(): { stamps: string[], lessons: string[], earned: string[] } {
  try {
    const raw = JSON.parse(localStorage.getItem(TROPHY_KEY) ?? '{}') as Record<string, unknown> | null
    return {
      stamps: known(raw?.stamps, FLOOR.map(d => d.id)),
      lessons: known(raw?.lessons, LESSONS),
      earned: known(raw?.earned, TROPHIES.map(t => t.id))
    }
  } catch {
    return { stamps: [], lessons: [], earned: [] }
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
    earn(id: string) {
      if (this.earned.includes(id) || !TROPHIES.some(t => t.id === id)) return
      this.settle([id])
    },
    settle(ids: string[]) {
      const fresh = [...new Set([...ids, ...followsFrom(this.stamps, this.lessons, [...this.earned, ...ids])])]
        .filter(id => !this.earned.includes(id))
      this.earned.push(...fresh)
      this.waiting.push(...fresh)
      this.save()
    },
    clearAll() {
      this.stamps = []
      this.lessons = []
      this.earned = []
      this.waiting = []
      try {
        localStorage.removeItem(TROPHY_KEY)
      } catch { /* storage unavailable */ }
    },
    save() {
      try {
        localStorage.setItem(TROPHY_KEY, JSON.stringify({ stamps: this.stamps, lessons: this.lessons, earned: this.earned }))
      } catch { /* storage unavailable: they last until the page closes */ }
    }
  }
})
