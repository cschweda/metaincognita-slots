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
  if (def.family === 'video' && def.betMode.kind === 'lines') {
    const { lines } = def.betMode
    return {
      sentence: `${lines.length} invisible lines zigzag across the reels. Three or more matching symbols on one line, starting from the left, pay. Here are a few of them.`,
      paths: [0, 3, 4, 6, 9].map(i => lines[i]!)
    }
  }
  if (def.family === 'wheel') {
    return {
      sentence: `Only the center line counts. At ${def.maxCoins} coins, a WHEEL there on the last reel wins one free turn of the big wheel, for the prize it stops on.`,
      paths: [[1, 1, 1], [1, 1, 1]]
    }
  }
  return null
}
