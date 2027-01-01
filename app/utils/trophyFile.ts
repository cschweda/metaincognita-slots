// app/utils/trophyFile.ts
// The postcards, passport and trophies as a file: to keep, or to carry to another device.
import type { Postcard } from '~/utils/nightOut'
import type { Answers } from '~/utils/trophies'

export interface Keepsakes { stamps: string[], lessons: string[], earned: string[], answers: Answers, postcards: Postcard[] }

const APP = 'metaincognita-slots'
/** Far more than a browser's storage can hold, so any copy saved here can be loaded again. */
export const BIGGEST_FILE = 20_000_000

export function keepsakesText(k: Keepsakes, now = new Date()): string {
  const { stamps, lessons, earned, answers, postcards } = k
  return JSON.stringify({ app: APP, version: 1, saved: now.toISOString(), stamps, lessons, earned, answers, postcards })
}

/** What the file holds, still to be checked piece by piece; null when it isn't one of ours. */
export function readKeepsakes(text: string): Record<string, unknown> | null {
  try {
    const data = JSON.parse(text) as Record<string, unknown> | null
    return data !== null && typeof data === 'object' && data.app === APP ? data : null
  } catch {
    return null
  }
}

/** Hand the file to the browser; returns its name. */
export function saveKeepsakes(k: Keepsakes, now = new Date()): string {
  const name = `slots-postcards-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`
  const url = URL.createObjectURL(new Blob([keepsakesText(k, now)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
  return name
}
