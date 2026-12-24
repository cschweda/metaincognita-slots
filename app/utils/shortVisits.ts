// app/utils/shortVisits.ts
// What a short visit can tell you about a machine: next to nothing. Plays thousands of
// 25-spin visits with the real engine and counts how much of each $100 came back.
// Seeded, so the same machine always gives the same figures.
import { initMachineState, mulberry32, nextSpinCost, spin } from '~/engine'
import type { MachineDef } from '~/engine'

/** Spins in a visit, and spins you play before you can guess. */
export const VISIT_SPINS = 25
export const VISITS = 4000
/** Each bar covers $25 of the $100; the last one takes everything from $200 up. */
export const BAR = 0.25
const BARS = 9

export interface ShortVisits {
  /** share of visits in each bar, adding up to 1 */
  bars: number[]
  /** one visit in ten gets back less than this share of its bets */
  low: number
  /** one visit in ten gets back more than this */
  high: number
  /** every visit's payback, lowest first */
  sorted: number[]
  /** everything paid back over everything bet, all visits together */
  overall: number
}

export function runShortVisits(def: MachineDef, opts: { coins?: number, oddsLevel?: number } = {}): ShortVisits {
  const coins = opts.coins ?? def.maxCoins
  const state = initMachineState(def)
  if (state.pachislo !== null && opts.oddsLevel !== undefined) state.pachislo.oddsLevel = opts.oddsLevel
  const rand = mulberry32(20261224)
  const sorted: number[] = []
  let allCost = 0
  let allBack = 0
  for (let v = 0; v < VISITS; v++) {
    let paid = 0
    let cost = 0
    let back = 0
    // a bonus belongs to the spin that won it, so a visit never ends in the middle of one
    while (paid < VISIT_SPINS || nextSpinCost(def, state, coins) === 0 || state.pachislo?.bonus) {
      const out = spin(def, state, coins, rand)
      if (isOwnSpin(out.gameKind, out.coinsIn)) paid++
      cost += out.coinsIn
      back += out.totalPayout
    }
    sorted.push(back / cost)
    allCost += cost
    allBack += back
  }
  sorted.sort((a, b) => a - b)
  const bars = Array<number>(BARS).fill(0)
  for (const s of sorted) bars[barOf(s)]! += 1 / VISITS
  return { bars, low: sorted[VISITS / 10]!, high: sorted[VISITS * 9 / 10]!, sorted, overall: allBack / allCost }
}

/** A spin you chose to pay for. Stock Rush's bonus games cost a coin, but belong to the bonus. */
export function isOwnSpin(gameKind: string, cost: number): boolean {
  return cost > 0 && gameKind !== 'jac' && gameKind !== 'interlude'
}

export function barOf(share: number): number {
  return Math.min(BARS - 1, Math.floor(share / BAR + 1e-9))
}

/** Share of visits that landed within $5 per $100 of the real payback. */
export function nearTruth(v: ShortVisits, real: number): number {
  return v.sorted.filter(s => Math.abs(s - real) <= 0.05).length / v.sorted.length
}
