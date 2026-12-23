// Seeded PRNG — same algorithm family as metaincognita-flameout.
// mulberry32: fast, solid 32-bit generator; deterministic per seed so
// simulations and tests are exactly reproducible.

export type RandomFn = () => number

export function mulberry32(seed: number): RandomFn {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * sfc32 (Chris Doty-Humphrey, PractRand): 128 bits of state against mulberry32's
 * 32, so live play is not confined to one 4.3-billion-number loop. Seeded
 * experiments stay on mulberry32, whose published figures are frozen.
 */
export function sfc32(a: number, b: number, c: number, d: number): RandomFn {
  const next = (): number => {
    const t = (((a + b) | 0) + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = ((c << 21) | (c >>> 11)) + t | 0
    return (t >>> 0) / 4294967296
  }
  for (let i = 0; i < 15; i++) next() // mix the seed in before anything is used
  return next
}

/** Crypto-quality seed for live play; sims pass fixed seeds instead. */
export function cryptoSeed(): number {
  const buf = new Uint32Array(1)
  globalThis.crypto.getRandomValues(buf)
  return buf[0]!
}
