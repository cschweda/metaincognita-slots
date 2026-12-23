// app/utils/howItPays.ts
// The "How this pays" demonstration: one plain sentence, plus example paths to
// draw on the reels (row per reel, from the left). Null = no demo written yet.
import type { MachineDef } from '~/engine'

export interface HowItPays {
  sentence: string
  paths: number[][]
}

export function howItPays(def: MachineDef): HowItPays | null {
  if (def.family === 'video' && def.betMode.kind === 'ways') {
    return {
      sentence: 'There are no lines. Three or more matching symbols on neighboring reels, starting from the left, pay at any height: 3 × 3 × 3 × 3 × 3 = 243 ways.',
      paths: [[1, 1, 1], [0, 2, 1], [2, 1, 0, 1], [1, 0, 2, 0, 2]]
    }
  }
  return null
}
