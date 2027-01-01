// Writes app/utils/floorFacts.ts: run `pnpm floor-facts` after changing a machine's math.
import { writeFileSync } from 'node:fs'
import { exactRtp } from '../app/engine'
import { FLOOR } from '../app/machines'

const lines = FLOOR.map((d) => {
  const r = exactRtp(d, { coins: d.maxCoins })
  return `  '${d.id}': { rtp: ${r.rtpPerCoin}, variance: ${r.variancePerCoin}, hits: ${r.hitFrequency} }`
})

writeFileSync(new URL('../app/utils/floorFacts.ts', import.meta.url), `// Each machine's exact figures at its full bet, kept so a page can show the whole floor at
// once: working them all out takes a browser about ten seconds. Written by pnpm floor-facts;
// tests/floorFacts.test.ts works them out again and fails if one is wrong.
export interface FloorFacts {
  rtp: number
  variance: number
  /** share of spins that pay anything */
  hits: number
}

export const FLOOR_FACTS: Readonly<Record<string, FloorFacts>> = {
${lines.join(',\n')}
}
`)
