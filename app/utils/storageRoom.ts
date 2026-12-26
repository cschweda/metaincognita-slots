// app/utils/storageRoom.ts
// How much of the browser's storage is left. A browser gives each site about five million
// characters, says nothing as they run out, and then simply refuses to save.
import { ref } from 'vue'

export const ROOM = 5_000_000
export const NEARLY = 0.8

export type Room = 'fine' | 'nearly' | 'full'
export const room = ref<Room>('fine')

function used(): number {
  let total = 0
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!
    total += key.length + (localStorage.getItem(key)?.length ?? 0)
  }
  return total
}

export function checkRoom(): void {
  try {
    room.value = used() > ROOM * NEARLY ? 'nearly' : 'fine'
  } catch { /* no storage at all, as in some private windows: nothing to run out of */ }
}

/** A save was refused. Only running out of room counts: storage may just be switched off. */
export function saveRefused(error: unknown): void {
  if (error instanceof DOMException && error.name === 'QuotaExceededError' && localStorage.length > 0) room.value = 'full'
}
