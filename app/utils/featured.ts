// app/utils/featured.ts
// Which machine gets the big card on the floor. A new one on every page load and
// every new session, always a modern machine, never the same one twice running.
import { ref } from 'vue'
import { FEATURED_COPY } from '~/components/floor/featuredCopy'

const KEY = 'slots-featured'

/** Every machine with featured text can headline; a test keeps that to the modern ones. */
export const HEADLINERS: readonly string[] = Object.keys(FEATURED_COPY)

export function pickFeatured(last: string | null, rand: () => number = Math.random): string {
  const pool = HEADLINERS.filter(id => id !== last)
  return pool[Math.floor(rand() * pool.length)]!
}

function recall(): string | null {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

export const featuredId = ref('')

export function nextFeatured(): void {
  featuredId.value = pickFeatured(featuredId.value || recall())
  try {
    sessionStorage.setItem(KEY, featuredId.value)
  } catch { /* storage unavailable: a reload may repeat the machine */ }
}
nextFeatured()
