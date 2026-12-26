// scripts/night-odds.ts
// Works out GOAL_ODDS in app/utils/nightGoal.ts: pnpm exec tsx --tsconfig .nuxt/tsconfig.app.json scripts/night-odds.ts [people] [machine]
import { FLOOR } from '../app/machines'
import { GOALS } from '../app/utils/nightGoal'
import { nightsInHundred } from '../app/utils/nightGoalSim'
import { isFreePlay } from '../app/utils/freePlay'

const people = Number(process.argv[2] ?? 20_000)
for (const def of FLOOR) {
  if (isFreePlay(def) || (process.argv[3] !== undefined && process.argv[3] !== def.id)) continue
  console.log(`  '${def.id}': [${nightsInHundred(def, GOALS, people).map(o => `[${o.join(', ')}]`).join(', ')}],`)
}
