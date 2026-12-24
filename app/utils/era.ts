// Which period each machine belongs to. Kept apart from floorArt.ts, which draws
// every machine and is far too heavy for code that only needs the answer.
export type Era = 'modern' | 'classic' | 'vintage'

const VINTAGE = new Set(['big-lulu', 'series-e-3line', 'series-e-multiplier'])
const CLASSIC = new Set(['diamond-doubler', 'sevens-ablaze', 'stock-rush'])

export function eraOf(machineId: string): Era {
  return VINTAGE.has(machineId) ? 'vintage' : CLASSIC.has(machineId) ? 'classic' : 'modern'
}
