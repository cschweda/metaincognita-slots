// app/utils/wildMults.ts
// Words for the free-game wilds that carry a multiplier.
import type { SpinOutcome, VideoMachineDef } from '~/engine'
import { formatCredits } from '~/utils/format'

/** The wild multipliers inside the best-multiplied win, reel by reel; empty when none helped. */
export function wildsAtWork(out: Pick<SpinOutcome, 'grid' | 'wins'>, def: VideoMachineDef): number[] {
  const worth = new Map(def.freeSpins?.wildMults?.map(w => [w.symbol, w.mult]))
  const product = (list: number[]): number => list.reduce((a, b) => a * b, 1)
  return out.wins
    .filter(w => w.line.startsWith('ways'))
    .map(w => out.grid.slice(0, w.symbols.length).map(col => Math.max(1, ...col.map(s => worth.get(s) ?? 1))).filter(m => m > 1))
    .reduce((best, list) => product(list) > product(best) ? list : best, [])
}

/** One plain sentence about a multiplied free game; null when no wild multiplied anything. */
export function wildMessage(out: SpinOutcome, def: VideoMachineDef): string | null {
  const mults = wildsAtWork(out, def)
  if (mults.length === 0) return null
  const total = mults.reduce((a, b) => a * b, 1)
  return `Free game paid ${formatCredits(out.totalPayout)}. ${mults.length === 1
    ? `A sunset wild made some ways pay ×${total}.`
    : `Sunset wilds made some ways pay ${mults.map(m => `×${m}`).join(' and ')}: ×${total} together.`}`
}
