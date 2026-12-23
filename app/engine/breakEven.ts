// app/engine/breakEven.ts
// The progressive meter value at which a max-coin bet returns exactly 100%.
// RTP is linear in the meter (the jackpot's probability is fixed; only its pay
// grows), so two exact evaluations pin the line: rtp(0) and rtp(reset).
import type { MachineDef } from './types'
import type { ExactRtpReport } from './exactRtp'
import { exactRtp } from './exactRtp'
import { feedProgressive, initProgressiveState } from './progressive'

export interface BreakEvenMeter {
  /** meter value (credits) where max-coin RTP = 100% */
  meterCredits: number
  /** where the meter restarts after a hit */
  resetCredits: number
  /** where the meter stops growing */
  maxCredits: number
  /** exact RTP with the meter sitting at its cap */
  rtpAtMax: number
  /** false when the cap sits below break-even: the machine never turns positive */
  reachable: boolean
}

/**
 * Only for machines whose top award pays ONE meter at max coins and whose exact
 * math is a cheap synchronous enumeration: the percent-fed stepper progressive
 * and the single-meter Bally. (Dual-meter Ballys alternate two meters; the
 * video/cascade Grands need the worker — neither is answered here.)
 */
export function breakEvenMeter(def: MachineDef): BreakEvenMeter | null {
  let reset: number
  let max: number
  if (def.family === 'stepper' && def.progressive !== null
    && def.paytable.some(e => e.kind === 'allSame' && e.progressiveAtMaxCoins === true)) {
    reset = def.progressive.reset
    max = def.progressive.max
  } else if (def.family === 'bally-em' && def.progressive?.kind === 'single') {
    reset = def.progressive.meter.reset
    max = def.progressive.meter.max
  } else {
    return null
  }
  const at = (meter: number): number =>
    exactRtp(def, { coins: def.maxCoins, progressiveValues: { meter } }).rtpPerCoin
  const rtp0 = at(0)
  const slope = (at(reset) - rtp0) / reset // RTP gained per meter credit
  if (!(slope > 0)) return null
  const meterCredits = (1 - rtp0) / slope
  return {
    meterCredits,
    resetCredits: reset,
    maxCredits: max,
    rtpAtMax: rtp0 + slope * max,
    reachable: meterCredits <= max
  }
}

export interface LiveMeterStats {
  /** max-coin RTP over endless play with the meter growing and resetting */
  longRunRtp: number
  /** share of max-coin spins made with the meter at or above break-even */
  shareAboveBreakEven: number
}

/**
 * What the machine returns when its meter is LIVE, not frozen at reset (the
 * exact report's convention). Between hits a meter is a deterministic function
 * of the spin count, so the average jackpot is a plain sum over "still not hit
 * after n spins", walked with the real feed controller until every meter sits
 * at its cap (from there the jackpot is simply the cap).
 *
 * The dual Bally alternates two meters: each can only be hit on the spins where
 * it is live, so each gets its own sum, weighted by its share of the spins.
 *
 * `atMaxCoins` lets a caller that already holds the max-coin exact report (the
 * video enumeration belongs in the worker) pass it in.
 */
export function liveMeterStats(
  def: MachineDef,
  atMaxCoins: ExactRtpReport = exactRtp(def, { coins: def.maxCoins })
): LiveMeterStats | null {
  const cfg = def.progressive
  if (cfg === null) return null
  const coins = def.maxCoins
  const top = atMaxCoins.breakdown.find(b => b.entryId === def.topAwardEntryId)
  if (top === undefined || !(top.probability > 0)) return null
  const p = top.probability
  // the average jackpot the exact report was computed with
  const assumed = cfg.kind === 'dual'
    ? (cfg.upper.reset + cfg.lower.reset) / 2
    : cfg.kind === 'single' ? cfg.meter.reset : cfg.reset
  const breakEven = assumed + (1 - atMaxCoins.rtpPerCoin) * coins / p
  const caps = cfg.kind === 'dual'
    ? { upper: cfg.upper.max, lower: cfg.lower.max }
    : { only: cfg.kind === 'single' ? cfg.meter.max : cfg.max }
  const walks = Object.entries(caps).map(([id, cap]) => ({ id, cap, alive: 1, avg: 0, above: 0, spins: 0 }))
  const state = initProgressiveState(cfg)
  const live = (): { id: string, value: number } => state.kind === 'dual'
    ? { id: state.live, value: state[state.live] }
    : { id: 'only', value: state.value }
  const capped = (): boolean => state.kind === 'dual'
    ? walks.every(w => state[w.id as 'upper' | 'lower'] >= w.cap)
    : state.value >= walks[0]!.cap
  while (!capped() && walks.some(w => w.alive > 1e-10)) {
    feedProgressive(def, state, 'before', coins)
    const meter = live()
    const w = walks.find(x => x.id === meter.id)!
    w.avg += w.alive * p * meter.value
    if (meter.value >= breakEven) w.above += w.alive * p
    w.alive *= 1 - p
    w.spins++
    feedProgressive(def, state, 'after', coins)
  }
  const spins = walks.reduce((s, w) => s + w.spins, 0)
  let avgJackpot = 0
  let above = 0
  for (const w of walks) {
    const share = w.spins / spins
    avgJackpot += share * (w.avg + w.alive * w.cap)
    above += share * (w.above + (w.cap >= breakEven ? w.alive : 0))
  }
  return {
    longRunRtp: atMaxCoins.rtpPerCoin + (avgJackpot - assumed) * p / coins,
    shareAboveBreakEven: above
  }
}
