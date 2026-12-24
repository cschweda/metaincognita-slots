// app/utils/diceLesson.ts
// The numbers behind /learn/dice: the 36 throws, how often a trip reaches a given
// space, and a seeded run of High Roller Row's own dice that asks whether a seven
// is ever due. Same seed, same numbers, on every visit.
import { boardMove, boardRoll } from '~/engine/boardBonus'
import { mulberry32 } from '~/engine/rng'
import type { BoardBonusConfig, MachineSessionState } from '~/engine/types'
import { HIGH_ROLLER_ROW } from '~/machines/high-roller-row'

export const DICE_THROWS = 200_000
const FACES = [1, 2, 3, 4, 5, 6]

/** How many of the 36 throws add up to `sum`. */
export function waysToThrow(sum: number): number {
  return FACES.filter(a => sum - a >= 1 && sum - a <= 6).length
}

/** Chance that a trip of `rolls` lands on `target` at least once. Doubles cost no roll. */
export function reachChance(cfg: BoardBonusConfig, target: number, rolls: number): number {
  let before = new Float64Array(cfg.spaces.length)
  for (let r = 1; r <= rolls; r++) {
    const now = new Float64Array(cfg.spaces.length)
    for (let pass = 0; pass < 40; pass++) {
      for (let from = 0; from < now.length; from++) {
        let sum = 0
        for (const a of FACES) {
          for (const b of FACES) {
            const { to } = boardMove(cfg, from, [a, b])
            sum += to === target ? 1 : (a === b ? now : before)[to]!
          }
        }
        now[from] = sum / 36
      }
    }
    before = now
  }
  return before[0]!
}

export interface DiceRow { label: string, throws: number, sevens: number }

/** Real throws from the game, sorted by how long it had been since the last seven. */
export function runDiceExperiment(): { rows: DiceRow[], sevens: number, longestWait: number } {
  const rand = mulberry32(20261224)
  const state = { progressive: null, videoFeature: null, pachislo: null, blackjackReel: null, lockReel: null, wheel: null } as MachineSessionState
  const rows: DiceRow[] = ['right after a seven', '1 to 4 throws without one', '5 to 9 throws without one', '10 to 19 throws without one', '20 or more without one']
    .map(label => ({ label, throws: 0, sevens: 0 }))
  let wait = 0
  let sevens = 0
  let longestWait = 0
  for (let i = 0; i < DICE_THROWS; i++) {
    // a trip that never runs out of rolls
    const feature = { kind: 'board' as const, position: 0, rolls: 2, won: 0, coins: HIGH_ROLLER_ROW.maxCoins }
    const event = boardRoll(HIGH_ROLLER_ROW, state, feature, rand).featureEvents[0]!
    if (event.type !== 'dice-rolled') continue
    const seven = event.dice[0] + event.dice[1] === 7
    const row = rows[wait === 0 ? 0 : wait < 5 ? 1 : wait < 10 ? 2 : wait < 20 ? 3 : 4]!
    row.throws++
    if (seven) {
      row.sevens++
      sevens++
      wait = 0
    } else {
      wait++
      longestWait = Math.max(longestWait, wait)
    }
  }
  return { rows, sevens, longestWait }
}
