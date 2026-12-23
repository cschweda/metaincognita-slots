// app/utils/orbBoard.ts
// Pure helpers for the hold & spin bonus ("lock the orbs"). A board is 15 boxes,
// numbered down each reel in turn: box = reel * 3 + row, as in the engine.
import type { LockedCell, SpinOutcome, VideoMachineDef } from '~/engine'
import { formatCredits } from '~/utils/format'
import { pluralize } from '~/utils/winLines'

export type Board = (LockedCell | null)[]

/** What the board is worth if the bonus ended now, by the engine's own rule. */
export function boardWorth(board: Board, times = 1): { credits: number, mult: number, total: number } {
  let credits = 0
  let mult = 0
  for (const c of board) {
    if (c === null) continue
    if ('mult' in c) mult += c.mult
    else credits += c.credits
  }
  mult = Math.max(1, mult) * times
  return { credits, mult, total: credits * mult }
}

/** The board after a respin's newly locked orbs, for when the bonus has ended. */
export function withNewOrbs(board: Board, out: Pick<SpinOutcome, 'featureEvents'>, def: VideoMachineDef): Board {
  const next = [...board]
  for (const e of out.featureEvents) {
    if (e.type === 'orbs-locked') {
      e.cells.forEach((cell, i) => {
        const credits = e.credits[i]!
        const value = def.holdAndSpin?.orbValues.find(v => 'credits' in v && v.credits === credits)
        next[cell] = { credits, label: value !== undefined && 'label' in value ? value.label : undefined }
      })
    } else if (e.type === 'pot-coins-locked') {
      e.cells.forEach((cell, i) => {
        next[cell] = { credits: e.credits[i]! }
      })
    } else if (e.type === 'mult-orbs-locked') {
      e.cells.forEach((cell, i) => {
        next[cell] = { mult: e.mults[i]! }
      })
    }
  }
  return next
}

const newOrbs = (out: Pick<SpinOutcome, 'featureEvents'>): number => out.featureEvents.reduce(
  (n, e) => e.type === 'orbs-locked' || e.type === 'mult-orbs-locked' ? n + e.cells.length : n, 0)

/** True for the paid spin that starts the bonus. */
export const startsOrbBonus = (out: Pick<SpinOutcome, 'featureEvents' | 'gameKind'>): boolean =>
  out.gameKind !== 'respin' && newOrbs(out) > 0

/** One plain sentence about a bonus spin; null when the spin wasn't one. */
export function orbMessage(out: SpinOutcome, def: VideoMachineDef): string | null {
  const cfg = def.holdAndSpin
  if (cfg === null) return null
  const orb = def.symbols[cfg.orbSymbol]?.label ?? 'orb'
  const n = newOrbs(out)
  const named = `${n} new ${n === 1 ? orb : pluralize(orb)}`
  if (startsOrbBonus(out)) return `${n} ${pluralize(orb)} locked! You get ${cfg.respins} free tries to land more.`
  if (out.gameKind !== 'respin') return null
  const ended = out.featureEvents.find(e => e.type === 'hold-and-spin-ended')
  if (ended?.type === 'hold-and-spin-ended') {
    return ended.filled
      ? `All 15 boxes filled! With the Grand, the bonus paid ${formatCredits(out.totalPayout)}.`
      : `No tries left. The bonus paid ${formatCredits(out.totalPayout)}.`
  }
  if (n > 0) return `${named}. Back to ${cfg.respins} tries.`
  const missed = out.featureEvents.find(e => e.type === 'respin-missed')
  const left = missed?.type === 'respin-missed' ? missed.remaining : 0
  return `Nothing new. ${left} ${left === 1 ? 'try' : 'tries'} left.`
}
