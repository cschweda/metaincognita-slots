// app/utils/visitTicket.ts
// The cash-out ticket's arithmetic: one visit to one machine, in plain numbers.
import type { MachineDef } from '~/engine'
import type { SpinRecord } from '~/stores/slots'
import { eraOf, type Era } from '~/utils/era'
import { labReportOpts } from '~/utils/floorIntel'
import { isFreePlay } from '~/utils/freePlay'
import { exactRtpAsync } from '~/utils/rtpClient'

type Row = Pick<SpinRecord, 'coins' | 'coinsInCents' | 'payoutCents'>

export interface VisitTicket {
  machineId: string
  name: string
  era: Era
  /** free play: this is what it would have cost */
  free: boolean
  /** spins you paid for */
  spins: number
  betCents: number
  paidCents: number
  /** spins that paid the bet back, or more */
  covered: number
  /** spins that paid something, but less than the bet */
  short: number
  nothing: number
  /** what the machine keeps on average from this much betting; null until worked out */
  keepCents: number | null
  /** the earliest spins had already dropped off the record */
  trimmed: boolean
}

/** Each paid spin with everything it won: free games and respins count toward the
 *  spin that set them off, not as lucky spins of their own. */
export function paidSpins(rows: readonly Row[]): { bet: number, paid: number }[] {
  const out: { bet: number, paid: number }[] = []
  for (const r of rows) {
    if (r.coinsInCents > 0) out.push({ bet: r.coinsInCents, paid: r.payoutCents })
    else if (out.length > 0) out[out.length - 1]!.paid += r.payoutCents
  }
  return out
}

export function ticketFrom(def: MachineDef, rows: readonly Row[], trimmed = false): VisitTicket {
  const spins = paidSpins(rows)
  const covered = spins.filter(s => s.paid >= s.bet).length
  const short = spins.filter(s => s.paid > 0 && s.paid < s.bet).length
  return {
    machineId: def.id,
    name: def.name,
    era: eraOf(def.id),
    free: isFreePlay(def),
    spins: spins.length,
    betCents: rows.reduce((a, r) => a + r.coinsInCents, 0),
    paidCents: rows.reduce((a, r) => a + r.payoutCents, 0),
    covered,
    short,
    nothing: spins.length - covered - short,
    keepCents: null,
    trimmed
  }
}

/** The house's average take on exactly these bets. Payback can change with the bet,
 *  so each bet size is worked out on its own. */
export async function averageKeep(def: MachineDef, rows: readonly Row[], oddsLevel?: number): Promise<number> {
  const byCoins = new Map<number, number>()
  for (const r of rows) byCoins.set(r.coins, (byCoins.get(r.coins) ?? 0) + r.coinsInCents)
  let keep = 0
  for (const [coins, cents] of byCoins) {
    if (cents === 0) continue
    const opts = { ...labReportOpts(def, coins), ...(oddsLevel === undefined ? {} : { oddsLevel }) }
    keep += cents * (1 - (await exactRtpAsync(def, opts)).rtpPerCoin)
  }
  return Math.round(keep)
}

/** The line worth remembering: how often it made a fuss, and how often that was a real win. */
export function ticketLesson(t: VisitTicket): string {
  const times = (n: number): string => n === 1 ? 'once' : `${n.toLocaleString('en-US')} times`
  const paying = t.covered + t.short
  if (paying === 0) return 'Not one spin paid. That happens more often than you\'d think.'
  const fuss = t.era === 'vintage' ? 'It rang the bell' : t.era === 'modern' ? 'It celebrated' : 'It paid out'
  if (t.short === 0) return `${fuss} ${times(paying)} in ${t.spins.toLocaleString('en-US')} ${t.spins === 1 ? 'spin' : 'spins'}, and went quiet the rest of the time.`
  if (t.covered === 0) return `${fuss} ${times(paying)}, and never once paid back what the spin cost.`
  return `${fuss} ${times(paying)}. In ${t.short.toLocaleString('en-US')} of those, it paid less than the spin cost.`
}

/** How this visit compares with the average one. Within a tenth of the money bet is about average. */
export function ticketLuck(t: VisitTicket): string {
  if (t.keepCents === null) return ''
  const lost = t.betCents - t.paidCents
  if (lost < 0) return 'You came out ahead, so you had a lucky visit.'
  const gap = lost - t.keepCents
  if (Math.abs(gap) <= t.betCents / 10) return 'You had an average visit.'
  return gap > 0 ? 'You had an unlucky visit.' : 'You had a lucky visit.'
}
