// app/utils/boardBonus.ts
// Words and places for the dice board.
import type { BoardBonusConfig, FeatureEvent, SpinOutcome, VideoMachineDef } from '~/engine'
import { formatCredits } from '~/utils/format'

export type DiceRoll = Extract<FeatureEvent, { type: 'dice-rolled' }>

export const diceRoll = (out: Pick<SpinOutcome, 'featureEvents'> | null): DiceRoll | null =>
  (out?.featureEvents.find(e => e.type === 'dice-rolled') as DiceRoll | undefined) ?? null

export const startsBoard = (out: Pick<SpinOutcome, 'featureEvents'>): boolean =>
  out.featureEvents.some(e => e.type === 'board-started')

/** Column and row (from 1) of a space on the 7 by 5 board: clockwise from the top left. */
export function spaceSpot(i: number): { col: number, row: number } {
  if (i < 7) return { col: i + 1, row: 1 }
  if (i < 10) return { col: 7, row: i - 5 }
  if (i < 17) return { col: 17 - i, row: 5 }
  return { col: 1, row: 21 - i }
}

/** How many of the 36 throws of two dice land exactly on `space` next. */
export function throwsTo(cfg: BoardBonusConfig, from: number, space: number): number {
  const n = cfg.spaces.length
  const ahead = (space - from + n) % n
  return ahead < 2 || ahead > 12 ? 0 : 6 - Math.abs(7 - ahead)
}

/** One plain sentence about a dice spin; null when the spin wasn't one. */
export function boardMessage(out: SpinOutcome, def: VideoMachineDef): string | null {
  const cfg = def.boardBonus
  if (cfg === undefined) return null
  const start = out.featureEvents.find(e => e.type === 'board-started')
  if (start?.type === 'board-started') return `${start.dice} dice! You get ${start.rolls} free rolls. Doubles roll again.`
  const roll = diceRoll(out)
  if (roll === null) return null
  const space = cfg.spaces[roll.to]!
  const pays = roll.to === 0
    ? `the ${space.name} pays ${formatCredits(cfg.passCredits)}`
    : `${space.name} pays ${formatCredits(space.credits)}${roll.passed ? `, plus ${formatCredits(cfg.passCredits)} for passing the start` : ''}`
  const end = out.featureEvents.find(e => e.type === 'board-ended')
  return `${roll.dice[0]} and ${roll.dice[1]}: ${pays}.${roll.doubles ? ' Doubles, so roll again!' : ''}`
    + `${end?.type === 'board-ended' ? ` Trip over: ${formatCredits(end.totalCredits)} in all.` : ''}`
}
