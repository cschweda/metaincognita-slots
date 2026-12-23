import { cryptoSeed, sfc32 } from '~/engine'
import type { RandomFn } from '~/engine'

const freshStream = (): RandomFn => sfc32(cryptoSeed(), cryptoSeed(), cryptoSeed(), cryptoSeed())

let current: RandomFn = freshStream()

/** Live-play RNG. A stable function identity that delegates to a swappable stream. */
export const liveRand: RandomFn = () => current()

/** Test seam: inject a seeded stream (tests) or reseed (new session). */
export function setLiveRand(fn: RandomFn): void {
  current = fn
}

export function reseedLiveRand(): void {
  current = freshStream()
}
