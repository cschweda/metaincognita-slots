// app/engine/betRules.ts
// Which bets a machine accepts. Pure and engine-side so the app (Sim Lab form),
// the workers and the node-side verify script all read the same rule.
import type { MachineDef } from './types'

/**
 * The one bet a machine accepts, or null when the player may choose 1..maxCoins.
 * Fixed-bet video (ways / feature machines) and pachislo reject anything else
 * in the engine; the cascade cabinet is a flat-bet machine whose Grand pays
 * the whole meter regardless of stake, so a smaller bet would be a
 * player-favourable game the cabinet never offers.
 */
export function requiredBet(def: MachineDef): number | null {
  if (def.family === 'video' && def.fixedBet) return def.maxCoins
  if (def.family === 'pachislo' || def.family === 'cascade') return def.maxCoins
  return null
}

/**
 * The bet levels worth checking end to end: the required bet when there is
 * one; every level on small machines (≤ 5 coins — where a max-coin gate or a
 * line joint changes the math); otherwise the two extremes.
 */
export function betLevelsToVerify(def: MachineDef): number[] {
  const locked = requiredBet(def)
  if (locked !== null) return [locked]
  if (def.maxCoins <= 5) return Array.from({ length: def.maxCoins }, (_, i) => i + 1)
  return [1, def.maxCoins]
}
