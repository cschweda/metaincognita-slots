// app/utils/labCompare.ts
// Two Sim Lab runs on the same bankroll, turned into the words and rows of the
// side-by-side view. Money is in cents throughout, since machines count in
// different coins.
import type { SimLabResult } from '~/engine/sessions'
import { FLOOR } from '~/machines'
import { formatCentsExact, formatPercent } from '~/utils/format'

/** Checked against the dark card for color-blind readers; the second line is also dashed. */
export const COMPARE_COLORS = ['#d97706', '#3b82f6'] as const

export interface CompareSide {
  name: string
  startCents: number
  spinCents: number
  bust: number
  ahead: number
  /** still had money, but no more than they came with */
  behind: number
  medianCents: number
  meanCents: number
  betCents: number
  expectedLossCents: number
  payback: number
  avgSpins: number
}

export function compareSide(r: SimLabResult): CompareSide {
  const def = FLOOR.find(m => m.id === r.machineId)
  const cents = (credits: number): number => Math.round(credits * (def?.denominationCents ?? 1))
  return {
    name: def?.name ?? r.machineId,
    startCents: cents(r.startCredits),
    spinCents: cents(r.bet),
    bust: r.riskOfRuin,
    ahead: r.pctAhead,
    behind: Math.max(0, 1 - r.riskOfRuin - r.pctAhead),
    medianCents: cents(r.medianEnd),
    meanCents: cents(r.meanEnd),
    betCents: cents(r.avgCoinIn),
    expectedLossCents: cents(r.houseEdge * r.avgCoinIn),
    payback: 1 - r.houseEdge,
    avgSpins: r.avgSpins
  }
}

/** Exact money with thousands separators: "$4,310.25". */
export function money(cents: number): string {
  return formatCentsExact(cents).replace(/\B(?=(\d{3})+(?=\.))/g, ',')
}

const moved = (s: CompareSide): string => {
  const change = s.meanCents - s.startCents
  return change === 0 ? 'broke even' : `${change < 0 ? 'lost' : 'won'} ${money(Math.abs(change))}`
}

const busted = (s: CompareSide): string => s.bust === 0 ? 'Nobody' : formatPercent(s.bust, 1)

/** The comparison in a few plain sentences. */
export function compareWords(a: CompareSide, b: CompareSide): string[] {
  const words = [
    `The average visitor ${moved(a)} on ${a.name} and ${moved(b)} on ${b.name}.`,
    a.bust === 0 && b.bust === 0
      ? 'Nobody went bust on either machine.'
      : `${busted(a)} went bust on ${a.name}, against ${busted(b).toLowerCase()} on ${b.name}.`
  ]
  const [big, small] = a.betCents >= b.betCents ? [a, b] : [b, a]
  if (small.betCents > 0 && big.betCents >= 1.5 * small.betCents) {
    words.push(`The biggest difference is how much gets bet. A visitor put ${money(big.betCents)} through ${big.name} and ${money(small.betCents)} through ${small.name}, winnings bet again included. The house keeps a share of every dollar bet, so more betting usually costs more.`)
  } else {
    words.push('Visitors bet a similar amount on both, so the gap comes from the payback and from luck.')
  }
  if (a.startCents !== b.startCents) {
    words.push(`The starting money is not quite the same, ${money(a.startCents)} against ${money(b.startCents)}, because each machine only takes whole coins.`)
  }
  return words
}

export function compareRows(a: CompareSide, b: CompareSide): { label: string, a: string, b: string }[] {
  const row = (label: string, f: (s: CompareSide) => string): { label: string, a: string, b: string } => ({ label, a: f(a), b: f(b) })
  return [
    row('Starts with', s => money(s.startCents)),
    row('One spin costs', s => money(s.spinCents)),
    row('Payback', s => formatPercent(s.payback)),
    row('Went bust', s => formatPercent(s.bust, 1)),
    row('Left with more than they came with', s => formatPercent(s.ahead, 1)),
    row('The visitor in the middle left with', s => money(s.medianCents)),
    row('The average visitor left with', s => money(s.meanCents)),
    row('Spins played, on average', s => Math.round(s.avgSpins).toLocaleString('en-US')),
    row('Money bet in all, on average', s => money(s.betCents)),
    row('What the house should keep of that', s => money(s.expectedLossCents))
  ]
}
