// app/utils/cabinetMessage.ts
// The one sentence a cabinet says about a landed spin. It always states what the
// spin did to the player, so a small "win" can't pass for a gain.
import type { SpinOutcome } from '~/engine'
import { formatCredits } from '~/utils/format'

export function cabinetMessage(out: Pick<SpinOutcome, 'coinsIn' | 'totalPayout'>): string {
  const { coinsIn, totalPayout } = out
  if (coinsIn === 0) {
    return totalPayout > 0 ? `Free game paid ${formatCredits(totalPayout)}.` : 'Nothing that time. It was a free game.'
  }
  if (totalPayout === 0) return `No win. You're down ${formatCredits(coinsIn)}.`
  const net = totalPayout - coinsIn
  const paid = `Paid ${formatCredits(totalPayout)} on a ${formatCredits(coinsIn)} bet.`
  if (net === 0) return `${paid} You broke even.`
  return `${paid} You're ${net > 0 ? 'up' : 'down'} ${formatCredits(Math.abs(net))}.`
}
