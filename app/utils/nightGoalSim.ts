// app/utils/nightGoalSim.ts
// Plays the nights behind GOAL_ODDS. Only the script and the tests use it, so it isn't in the app.
import { feedProgressive, initMachineState, mulberry32, nextSpinCost, spin } from '~/engine'
import type { MachineDef } from '~/engine'
import { midBonus, NIGHT_MINUTES, PURSE_CENTS } from '~/utils/nightOut'
import { isOwnSpin } from '~/utils/shortVisits'

/** One machine takes one bet only: the others open on the bet the store starts them at. */
export const openingBet = (def: MachineDef): number => def.family === 'blackjack-reel' || def.family === 'lock-reel' ? 1 : def.maxCoins

/**
 * Out of 100 people, how many get to each goal, and how many run out of money first. They
 * sit at one machine with $200 and play its opening bet, a minute a spin, and go home as
 * soon as they have the goal. Otherwise they stay until midnight, or until they can't
 * cover the bet. One night answers for every goal: it is played on until the biggest.
 */
export function nightsInHundred(def: MachineDef, goals: readonly number[], people: number, seed = 20261226): [made: number, broke: number][] {
  const rand = mulberry32(seed)
  const coins = openingBet(def)
  const cents = (c: number): number => Math.round(c * def.denominationCents)
  const top = Math.max(...goals)
  const count = goals.map((): [number, number] => [0, 0])
  for (let p = 0; p < people; p++) {
    const state = initMachineState(def)
    let cash = PURSE_CENTS
    let best = cash
    let left = NIGHT_MINUTES
    let broke = false
    while (best < top && (left > 0 || midBonus(def, state, coins))) {
      if (cents(nextSpinCost(def, state, coins)) > cash) {
        broke = true
        break
      }
      feedProgressive(def, state.progressive, 'before', coins)
      const out = spin(def, state, coins, rand)
      feedProgressive(def, state.progressive, 'after', out.coinsIn)
      if (isOwnSpin(out.gameKind, out.coinsIn)) left--
      cash += cents(out.totalPayout) - cents(out.coinsIn)
      best = Math.max(best, cash)
    }
    goals.forEach((g, i) => {
      if (best >= g) count[i]![0]++
      else if (broke) count[i]![1]++
    })
  }
  return count.map(([a, b]) => [Math.round(a / people * 100), Math.round(b / people * 100)])
}
