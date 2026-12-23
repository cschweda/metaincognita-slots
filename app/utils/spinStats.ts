// app/utils/spinStats.ts
// The Stats overlay's arithmetic: one machine's recorded spins, split by what
// each did to your money. A pay smaller than the bet counts as lost, because it is.
import type { SpinRecord } from '~/stores/slots'

type Money = Pick<SpinRecord, 'coinsInCents' | 'payoutCents'>
export type SpinResult = 'won' | 'lost' | 'even'

export interface SpinStats {
  spins: number
  /** spins that cost nothing: free games, respins, wheel spins */
  freeSpins: number
  won: number
  wonCents: number
  lost: number
  lostCents: number
  even: number
  /** lost spins that did pay something, only less than the bet */
  shortPays: number
  betCents: number
  paidCents: number
  netCents: number
}

export const netOf = (r: Money): number => r.payoutCents - r.coinsInCents

export function resultOf(r: Money): SpinResult {
  const net = netOf(r)
  return net > 0 ? 'won' : net < 0 ? 'lost' : 'even'
}

export function spinStats(rows: readonly Money[]): SpinStats {
  const s: SpinStats = { spins: rows.length, freeSpins: 0, won: 0, wonCents: 0, lost: 0, lostCents: 0, even: 0, shortPays: 0, betCents: 0, paidCents: 0, netCents: 0 }
  for (const r of rows) {
    const net = netOf(r)
    const result = resultOf(r)
    s[result]++
    if (result === 'won') s.wonCents += net
    if (result === 'lost') {
      s.lostCents -= net
      if (r.payoutCents > 0) s.shortPays++
    }
    if (r.coinsInCents === 0) s.freeSpins++
    s.betCents += r.coinsInCents
    s.paidCents += r.payoutCents
    s.netCents += net
  }
  return s
}

/** "3× Bell · Wild ×2": repeats of the same pay are counted, not listed again. */
export function joinLabels(labels: readonly string[]): string {
  const counts = new Map<string, number>()
  for (const l of labels) counts.set(l, (counts.get(l) ?? 0) + 1)
  return [...counts].map(([l, n]) => n > 1 ? `${l} (${n} times)` : l).join(' · ')
}
