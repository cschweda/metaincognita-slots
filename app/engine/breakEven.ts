// app/engine/breakEven.ts
// The progressive meter value at which a max-coin bet returns exactly 100%.
// RTP is linear in the meter (the jackpot's probability is fixed; only its pay
// grows), so two exact evaluations pin the line: rtp(0) and rtp(reset).
import type { MachineDef } from './types'
import { exactRtp } from './exactRtp'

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
