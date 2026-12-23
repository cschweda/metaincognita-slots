// app/utils/teaseRate.ts
// How often a weighted reel machine stops its top symbol one row off the
// payline, next to how often the same reels would if every stop were equally
// likely. The claim "weighted reels manufacture near misses" is about design,
// not about weighting as such, so the /learn pages print this instead.
import { topStepperSymbol } from '~/engine/nearMiss'
import type { StepperMachineDef, WheelMachineDef } from '~/engine/types'

export interface TeaseRate {
  /** share of spins with the top symbol just above or below the line on some reel */
  actual: number
  /** the same reels with every stop equally likely */
  unweighted: number
}

export function teaseRate(def: StepperMachineDef | WheelMachineDef): TeaseRate {
  const top = topStepperSymbol(def)
  if (top === null) return { actual: 0, unweighted: 0 }
  let missActual = 1
  let missUnweighted = 1
  def.physicalStrips.forEach((strip, r) => {
    const n = strip.length
    const teases = (stop: number): boolean => strip[stop] !== top.symbol
      && (strip[(stop - 1 + n) % n] === top.symbol || strip[(stop + 1) % n] === top.symbol)
    const vmap = def.virtualMaps[r]!
    missActual *= 1 - vmap.filter(teases).length / vmap.length
    missUnweighted *= 1 - strip.filter((_, stop) => teases(stop)).length / n
  })
  return { actual: 1 - missActual, unweighted: 1 - missUnweighted }
}
