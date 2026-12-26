// app/utils/nightGoal.ts
// What you'd like to go home with, and how likely that is. The chance of going broke
// always travels with the chance of making it: the machines with bigger bets make more goals
// and empty more pockets, and the first number alone would teach people to bet big.
export const GOALS = [22_000, 25_000, 30_000] as const
export type Goal = typeof GOALS[number]
export const DEFAULT_GOAL: Goal = 22_000

/**
 * Out of 100 people with $200, per goal: [make it, run out of money first]. They play one
 * machine all night at its opening bet and leave once they have the goal. Everybody else
 * is still there at midnight. From scripts/night-odds.ts, 20,000 people a machine; a test
 * plays some of them again, so a changed machine can't leave these behind.
 */
export const GOAL_ODDS: Readonly<Record<string, readonly (readonly [made: number, broke: number])[]>> = {
  'wonder-wheel': [[40, 0], [18, 0], [6, 0]],
  'thunderhoof': [[30, 0], [13, 0], [4, 0]],
  'high-roller-row': [[14, 0], [1, 0], [0, 0]],
  'sugar-town': [[22, 0], [6, 0], [0, 0]],
  'yeti-peak': [[22, 0], [4, 0], [0, 0]],
  'potion-party': [[16, 0], [1, 0], [0, 0]],
  'canal-royale': [[6, 0], [0, 0], [0, 0]],
  'dragons-hoard': [[8, 0], [0, 0], [0, 0]],
  'thunder-vault': [[16, 0], [5, 0], [0, 0]],
  'ruby-of-gargoyle': [[16, 0], [5, 0], [1, 0]],
  'diamond-doubler': [[57, 39], [45, 46], [34, 50]],
  'sevens-ablaze': [[51, 20], [37, 21], [23, 21]],
  'series-e-3line': [[62, 29], [47, 35], [31, 37]],
  'series-e-multiplier': [[53, 45], [42, 54], [31, 59]],
  'big-lulu': [[51, 49], [38, 62], [28, 72]],
  'stock-rush': [[48, 0], [37, 0], [18, 0]]
}

export const isGoal = (v: unknown): v is Goal => (GOALS as readonly unknown[]).includes(v)
