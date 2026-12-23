// app/engine/breakEven.ts
// The progressive meter value at which a max-coin bet returns exactly 100%.
// RTP is linear in the meter (the jackpot's probability is fixed; only its pay
// grows), so two exact evaluations pin the line: rtp(0) and rtp(reset).
import type { MachineDef } from './types'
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
 * exact report's convention). Between hits the meter is a deterministic
 * function of the spin count, so the average jackpot is a plain sum over
 * "still not hit after n spins", walked with the real feed controller.
 * Null for machines without one max-coin meter (the dual Bally alternates two).
 */
export function liveMeterStats(def: MachineDef): LiveMeterStats | null {
  if (def.progressive === null || def.progressive.kind === 'dual') return null
  const reset = def.progressive.kind === 'single' ? def.progressive.meter.reset : def.progressive.reset
  const coins = def.maxCoins
  const base = exactRtp(def, { coins })
  const top = base.breakdown.find(b => b.entryId === def.topAwardEntryId)
  if (top === undefined || !(top.probability > 0)) return null
  const p = top.probability
  const breakEven = reset + (1 - base.rtpPerCoin) * coins / p
  const state = initProgressiveState(def.progressive)
  let alive = 1
  let avgJackpot = 0
  let above = 0
  while (alive > 1e-10) {
    feedProgressive(def, state, 'before', coins)
    const meter = state.kind === 'dual' ? 0 : state.value
    avgJackpot += alive * p * meter
    if (meter >= breakEven) above += alive * p
    feedProgressive(def, state, 'after', coins)
    alive *= 1 - p
  }
  return {
    longRunRtp: base.rtpPerCoin + (avgJackpot - reset) * p / coins,
    shareAboveBreakEven: above
  }
}
