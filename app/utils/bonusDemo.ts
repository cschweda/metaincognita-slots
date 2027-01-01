// app/utils/bonusDemo.ts
// "See the bonus": plays a fresh copy of a machine, out of sight, until a spin starts its
// bonus, and hands that spin over to be watched. Nothing is rigged: it is the same engine
// and the same odds, and the spins it took to get there are counted and shown.
import { feedProgressive, initMachineState, mulberry32, nextSpinCost, spin } from '~/engine'
import type { MachineDef, MachineSessionState, RandomFn, SpinOutcome } from '~/engine'

/** Long odds even for the stingiest bonus; only here so a search can't run for ever. */
const MOST_SPINS = 50_000

export interface FoundBonus {
  /** the machine as it stood just before the spin that starts the bonus */
  state: MachineSessionState
  /** the draws that spin is about to get, and every one after it */
  rand: RandomFn
  /** spins it took, that one included, and what they cost */
  spins: number
  spentCents: number
  /** what the spins before it paid */
  backCents: number
}

export function hasBonus(def: MachineDef): boolean {
  if (def.family === 'wheel') return true
  return def.family === 'video'
    && [def.freeSpins, def.holdAndSpin, def.potBonus, def.buildBonus, def.boardBonus].some(b => b !== null && b !== undefined)
}

/** One spin at the full bet, with the jackpot meter fed as the real machine feeds it. */
export function demoSpin(def: MachineDef, state: MachineSessionState, rand: RandomFn): SpinOutcome {
  feedProgressive(def, state.progressive, 'before', def.maxCoins)
  const out = spin(def, state, def.maxCoins, rand)
  feedProgressive(def, state.progressive, 'after', out.coinsIn)
  return out
}

export function findBonus(def: MachineDef, seed: number): FoundBonus | null {
  const seeds = mulberry32(seed)
  const state = initMachineState(def)
  const betCents = def.maxCoins * def.denominationCents
  let backCents = 0
  for (let spins = 1; spins <= MOST_SPINS; spins++) {
    const own = Math.floor(seeds() * 2 ** 32)
    const before = structuredClone(state)
    const out = demoSpin(def, state, mulberry32(own))
    if (nextSpinCost(def, state, def.maxCoins) === 0) {
      return { state: before, rand: mulberry32(own), spins, spentCents: spins * betCents, backCents }
    }
    backCents += Math.round(out.totalPayout * def.denominationCents)
  }
  return null
}
