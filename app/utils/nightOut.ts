// app/utils/nightOut.ts
// A night at the casino: $200, four hours, and a postcard at the end. The arithmetic
// only; the session store plays the night, and the worker plays everybody else's.
import { feedProgressive, initMachineState, mulberry32, nextSpinCost, spin } from '~/engine'
import type { MachineDef, MachineSessionState, SpinOutcome } from '~/engine'
import { FLOOR } from '~/machines'
import { isFreePlay } from '~/utils/freePlay'
import { isGoal } from '~/utils/nightGoal'
import type { Goal } from '~/utils/nightGoal'
import { isOwnSpin } from '~/utils/shortVisits'

export const PURSE_CENTS = 20_000
export const OPENS_AT = 20 // 8 pm
export const NIGHT_MINUTES = 240
/** the clock is generous: at a real machine a minute is closer to ten spins */
export const SPIN_MINUTES = 1
/** getting up, looking around and sitting down somewhere else */
export const WALK_MINUTES = 5
export const PEOPLE = 1000

/** Spins in a row on one machine at one bet. */
export interface NightStop { id: string, coins: number, spins: number, betCents: number, paidCents: number, oddsLevel?: number }
export interface NightMoment { cents: number, id: string, spin: number }
export interface Night {
  /** when it began; its postcard has the same number, so one night makes one card */
  id: number
  /** what you'd like to go home with; null for just a night out */
  goalCents: Goal | null
  minutes: number
  spins: number
  stops: NightStop[]
  /** the best single spin, with everything it set off */
  best: NightMoment | null
  /** the spin being played now, still adding up its free games */
  run: NightMoment | null
}
/** How a thousand other people did with the same stops and bets. */
export interface Crowd {
  ahead: number
  medianCents: number
  /** how many you did better than */
  beaten: number
  /** how many had your goal in hand at some point, as the invitation counts them; only when you had one */
  reached?: number
  /** cards from before v0.34: how many still had it at the end */
  made?: number
  /** people per bar; the first bar starts at `from` bars from even, the last takes everything above */
  bars: number[]
  from: number
  stepCents: number
}
export interface Postcard {
  /** when it was written, in milliseconds */
  id: number
  spins: number
  stops: NightStop[]
  betCents: number
  netCents: number
  goalCents: Goal | null
  best: NightMoment | null
  /** what this much betting costs on average; null until worked out */
  averageCents: number | null
  crowd: Crowd | null
}

export function freshNight(goalCents: Goal | null = null): Night {
  return { id: Date.now(), goalCents, minutes: 0, spins: 0, stops: [], best: null, run: null }
}

/** Some machines take one bet only. */
const fixedBet = (def: MachineDef): boolean => def.family === 'pachislo' || (def.family === 'video' && def.fixedBet)
/** The smallest bet any machine takes. With less than this, the night is over. */
export const CHEAPEST_CENTS = Math.min(...FLOOR.filter(d => !isFreePlay(d)).map(d =>
  d.denominationCents * (fixedBet(d) ? d.maxCoins : 1)))

/** A bonus that is already paid for may always be played to the end. */
export function midBonus(def: MachineDef, state: MachineSessionState, coins: number): boolean {
  return nextSpinCost(def, state, coins) === 0 || (state.pachislo !== null && state.pachislo.bonus !== null)
}

/** Books one spin into the night: the time, the stop, and whether it's the best so far. */
export function bookNight(night: Night, def: MachineDef, out: SpinOutcome, coins: number, oddsLevel?: number): void {
  const bet = Math.round(out.coinsIn * def.denominationCents)
  const paid = Math.round(out.totalPayout * def.denominationCents)
  let stop = night.stops.at(-1)
  if (isOwnSpin(out.gameKind, out.coinsIn) || stop === undefined) {
    if (stop !== undefined && stop.id !== def.id) night.minutes += WALK_MINUTES
    night.minutes += SPIN_MINUTES
    if (stop === undefined || stop.id !== def.id || stop.coins !== coins || stop.oddsLevel !== oddsLevel) {
      stop = { id: def.id, coins, spins: 0, betCents: 0, paidCents: 0, ...(oddsLevel === undefined ? {} : { oddsLevel }) }
      night.stops.push(stop)
    }
    stop.spins++
    night.spins++
    const here = night.stops.filter(s => s.id === def.id).reduce((a, s) => a + s.spins, 0)
    night.run = { cents: 0, id: def.id, spin: here }
  } else if (stop.id !== def.id) {
    // a bonus won here earlier, and played now: it belongs to this machine, not the last one
    stop = night.stops.findLast(s => s.id === def.id) ?? stop
    if (night.run?.id !== stop.id) night.run = { cents: 0, id: stop.id, spin: night.stops.filter(s => s.id === stop!.id).reduce((a, s) => a + s.spins, 0) }
  }
  stop.betCents += bet
  stop.paidCents += paid
  if (night.run === null) return
  night.run.cents += paid
  if (night.run.cents > (night.best?.cents ?? 0)) night.best = { ...night.run }
}

/** "8:45 pm", and midnight at the end of it. */
export function nightClock(minutes: number): string {
  const m = Math.min(NIGHT_MINUTES, minutes)
  if (m >= NIGHT_MINUTES) return 'Midnight'
  return `${OPENS_AT - 12 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} pm`
}

export function postcardFrom(night: Night, cashCents: number): Postcard {
  return {
    id: night.id,
    spins: night.spins,
    stops: night.stops.map(s => ({ ...s })),
    betCents: night.stops.reduce((a, s) => a + s.betCents, 0),
    netCents: cashCents - PURSE_CENTS,
    goalCents: night.goalCents,
    best: night.best === null ? null : { ...night.best },
    averageCents: null,
    crowd: null
  }
}

/** One person has your night: the same stops and bets, for as long as their $200 lasts. */
function oneNight(stops: readonly NightStop[], rand: () => number): { net: number, most: number } {
  const states = new Map<string, MachineSessionState>()
  let cash = PURSE_CENTS
  let most = cash
  for (const s of stops) {
    const def = FLOOR.find(d => d.id === s.id)
    if (def === undefined) continue
    const coins = fixedBet(def) ? def.maxCoins : s.coins // a saved card may be older than the machine's bets
    let state = states.get(s.id)
    if (state === undefined) {
      state = initMachineState(def)
      states.set(s.id, state)
    }
    if (state.pachislo !== null && s.oddsLevel !== undefined && state.pachislo.bonus === null) state.pachislo.oddsLevel = s.oddsLevel
    let left = s.spins
    while (left > 0 || midBonus(def, state, coins)) {
      if (nextSpinCost(def, state, coins) * def.denominationCents > cash) break
      feedProgressive(def, state.progressive, 'before', coins)
      const out = spin(def, state, coins, rand)
      feedProgressive(def, state.progressive, 'after', out.coinsIn)
      if (isOwnSpin(out.gameKind, out.coinsIn)) left--
      cash += Math.round(out.totalPayout * def.denominationCents) - Math.round(out.coinsIn * def.denominationCents)
      most = Math.max(most, cash)
    }
  }
  return { net: cash - PURSE_CENTS, most }
}

export function runNights(stops: readonly NightStop[], mineCents: number, people = PEOPLE, goalCents: number | null = null): Crowd {
  const rand = mulberry32(20261225)
  const nights = Array.from({ length: people }, () => oneNight(stops, rand))
  const nets = nights.map(n => n.net).sort((a, b) => a - b)
  // steps of whole $5s, about twenty bars, with the few luckiest gathered in the last one
  const top = nets[Math.floor(people * 0.97)]!
  const stepCents = Math.max(500, Math.ceil((top - nets[0]!) / 22 / 500) * 500)
  const from = Math.floor(nets[0]! / stepCents)
  const bars = Array<number>(Math.max(1, Math.floor(top / stepCents)) - from + 1).fill(0)
  const crowd: Crowd = {
    ahead: nets.filter(n => n > 0).length,
    medianCents: nets[Math.floor(people / 2)]!,
    beaten: nets.filter(n => n < mineCents).length,
    ...(goalCents === null ? {} : { reached: nights.filter(n => n.most >= goalCents).length }),
    bars,
    from,
    stepCents
  }
  for (const n of nets) bars[barOfNight(crowd, n)]!++
  return crowd
}

export function barOfNight(c: Pick<Crowd, 'bars' | 'from' | 'stepCents'>, netCents: number): number {
  return Math.min(c.bars.length - 1, Math.max(0, Math.floor(netCents / c.stepCents) - c.from))
}

// ── reading them back from storage: anything odd is dropped, never trusted ──
const num = (v: unknown, lo = 0, hi = 1e12): v is number => typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi
const obj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v)

function readStops(raw: unknown): NightStop[] {
  return !Array.isArray(raw)
    ? []
    : raw.flatMap((s): NightStop[] => {
        if (!obj(s)) return []
        const def = FLOOR.find(d => d.id === s.id)
        if (def === undefined || !num(s.coins, 1, def.maxCoins) || !num(s.spins, 0, NIGHT_MINUTES) || !num(s.betCents) || !num(s.paidCents)) return []
        return [{ id: def.id, coins: s.coins, spins: s.spins, betCents: s.betCents, paidCents: s.paidCents, ...(num(s.oddsLevel, 1, 6) ? { oddsLevel: s.oddsLevel } : {}) }]
      }).slice(0, NIGHT_MINUTES)
}
function readMoment(raw: unknown): NightMoment | null {
  return obj(raw) && FLOOR.some(d => d.id === raw.id) && num(raw.cents) && num(raw.spin, 1) ? { cents: raw.cents, id: raw.id as string, spin: raw.spin } : null
}
export function readNight(raw: unknown): Night | null {
  if (!obj(raw) || !num(raw.minutes) || !num(raw.spins)) return null
  return { id: num(raw.id, 1, 1e14) ? raw.id : Date.now(), goalCents: isGoal(raw.goalCents) ? raw.goalCents : null, minutes: raw.minutes, spins: raw.spins, stops: readStops(raw.stops), best: readMoment(raw.best), run: readMoment(raw.run) }
}
export function readPostcard(raw: unknown): Postcard | null {
  if (!obj(raw) || !num(raw.id, 1, 1e14) || !num(raw.spins, 1) || !num(raw.betCents) || !num(raw.netCents, -PURSE_CENTS)) return null
  const c = raw.crowd
  const crowd = obj(c) && num(c.ahead) && num(c.medianCents, -1e12) && num(c.beaten) && num(c.from, -1e6) && num(c.stepCents, 1)
    && Array.isArray(c.bars) && c.bars.length > 0 && c.bars.length < 200 && c.bars.every(b => num(b))
    ? { ahead: c.ahead, medianCents: c.medianCents, beaten: c.beaten, ...(num(c.reached) ? { reached: c.reached } : {}), ...(num(c.made) ? { made: c.made } : {}), bars: c.bars as number[], from: c.from, stepCents: c.stepCents }
    : null
  return {
    id: raw.id, spins: raw.spins, stops: readStops(raw.stops), betCents: raw.betCents, netCents: raw.netCents,
    goalCents: isGoal(raw.goalCents) ? raw.goalCents : null, best: readMoment(raw.best), averageCents: num(raw.averageCents, -1e12) ? raw.averageCents : null, crowd
  }
}
