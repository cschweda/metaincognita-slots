// app/utils/potBonus.ts
// Words for the collection pots bonus.
import type { PotEffect, SpinOutcome, VideoMachineDef } from '~/engine'
import { formatCredits } from '~/utils/format'

export const POT_TEXT: Record<PotEffect, { pot: string, sign: string, does: string }> = {
  double: { pot: 'red', sign: 'Double', does: 'every coin pays double' },
  row: { pot: 'green', sign: 'Extra row', does: 'the board gets a fourth row' },
  try: { pot: 'blue', sign: 'Extra try', does: 'you get one more try' }
}
const list = (parts: string[]): string => parts.length < 2
  ? parts.join('')
  : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`

export const startsPotBonus = (out: Pick<SpinOutcome, 'featureEvents'>): boolean =>
  out.featureEvents.some(e => e.type === 'pots-boiled')

/** One plain sentence about a bonus spin; null when the spin wasn't one. */
export function potMessage(out: SpinOutcome, def: VideoMachineDef): string | null {
  if (def.potBonus === undefined) return null
  let landed = 0
  let tries = 0
  for (const e of out.featureEvents) {
    if (e.type === 'pots-boiled') {
      const pots = list(e.effects.map(x => POT_TEXT[x].pot))
      return `The ${pots} ${e.effects.length === 1 ? 'pot' : 'pots'} boiled over: ${list(e.effects.map(x => POT_TEXT[x].does))}. ${e.tries} tries.`
    }
    if (e.type === 'pot-bonus-ended') {
      return `${e.filled ? 'Every box filled!' : 'No tries left.'} The bonus paid ${formatCredits(e.totalCredits)}${e.doubled ? ', doubled' : ''}.`
    }
    if (e.type === 'pot-coins-locked') landed = e.cells.length
    if (e.type === 'pot-tries-reset') tries = e.tries
    if (e.type === 'pot-try-missed') return `Nothing new. ${e.remaining} ${e.remaining === 1 ? 'try' : 'tries'} left.`
  }
  return landed === 0 ? null : `${landed} new ${landed === 1 ? 'coin' : 'coins'}. Back to ${tries} tries.`
}
