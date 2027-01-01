// The count room's crowd: how a run's visits ended, as people out of 1,000.
import type { SimLabResult } from '~/engine/sessions'

/** ran out of money, left with less, left with as much or more */
export const CROWD_COLORS = ['#ff7a5c', '#ffc93c', '#7be0a4'] as const

/** People out of 1,000, or the whole crowd when it was smaller. They always add up. */
export function crowdOf(r: Pick<SimLabResult, 'riskOfRuin' | 'pctAhead' | 'sessions'>): [number, number, number] {
  const people = Math.min(1000, r.sessions)
  const out = Math.round(r.riskOfRuin * people)
  const more = Math.min(people - out, Math.round(r.pctAhead * people))
  return [out, people - out - more, more]
}
