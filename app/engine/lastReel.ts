// Does the last reel still decide something big? Found by playing the same spin again
// through the real engine, once for every place that reel could stop.
import { initMachineState, spin } from './index'
import type { FeatureEvent, MachineDef, MachineSessionState, SpinOutcome } from './types'

/** A big win adds at least this many times the bet to what's already won. */
export const BIG_WIN = 15

/**
 * Bonuses the reels build up to together. Potion Party's pots boil on a draw of their own, and
 * Wonder Wheel's wheel needs only the last reel, so neither says anything about this spin.
 */
const STARTS: ReadonlySet<FeatureEvent['type']> = new Set([
  'free-spins-triggered', 'free-spins-retriggered', 'orbs-locked', 'mult-orbs-locked',
  'build-started', 'board-started'
])

/** The reels of this machine can start a bonus that counts here. */
export function reelsStartBonus(def: MachineDef): boolean {
  return def.family === 'video' && (def.holdAndSpin !== null || def.buildBonus !== undefined
    || def.boardBonus !== undefined || (def.freeSpins !== null && (def.scatter?.triggerCount ?? null) !== null))
}

export interface LastReelOdds {
  /** stops that would add a big win or start a bonus */
  good: number
  /** stops in all, each as likely as the next */
  of: number
}

/** Null when it makes no difference: nothing big is left to win, or it's won already. */
export function lastReelOdds(def: MachineDef, out: SpinOutcome): LastReelOdds | null {
  if (out.gameKind !== 'base' && out.gameKind !== 'free-spin') return null
  const name = new RegExp(`^reel${out.grid.length}-(stop|virtual)$`)
  const draws = out.trace.draws
  const last = draws.findIndex(d => name.test(d.label))
  if (last < 0) return null
  const before = draws.slice(0, last).map(d => d.raw)
  const after = draws.slice(last + 1).map(d => d.raw)
  const of = draws[last]!.range
  const big = BIG_WIN * out.coins
  const pays: number[] = []
  const starts: boolean[] = []
  for (let stop = 0; stop < of; stop++) {
    const raws = [...before, (stop + 0.5) / of, ...after]
    let i = 0
    const again = spin(def, stateFor(def, out), out.coins, () => raws[i++] ?? 0.5)
    pays.push(again.totalPayout)
    starts.push(again.featureEvents.some(e => STARTS.has(e.type)))
  }
  // what every stop gives is won already, and the last reel doesn't decide it
  const sure = Math.min(...pays)
  const bonusSure = starts.every(Boolean)
  const good = pays.filter((p, s) => p - sure >= big || (starts[s]! && !bonusSure)).length
  return good === 0 ? null : { good, of }
}

function stateFor(def: MachineDef, out: SpinOutcome): MachineSessionState {
  const state = initMachineState(def)
  if (out.gameKind === 'free-spin' && def.family === 'video' && def.freeSpins !== null) {
    state.videoFeature = { kind: 'freeSpins', remaining: 2, multiplier: def.freeSpins.multiplier, coins: out.coins }
  }
  return state
}
