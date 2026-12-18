import { exactRtp } from '~/engine'
import type { ExactRtpReport, MachineDef } from '~/engine'

export interface FloorIntel {
  rtp: number
  hitFrequency: number
  /** standard deviation of per-coin pay — the computed volatility figure */
  sdPerCoin: number
  topAwardId: string | null
  topAwardProbability: number | null
}

export interface FloorIntelOptions {
  /** pachislo operator level 1..6 */
  oddsLevel?: number
  /**
   * Active line/coin count. For 'lines' machines (Bally lines, selectable-line
   * video) the per-spin hit frequency and volatility depend on this; RTP/coin
   * does not. Omit to use the machine's maxCoins (the headline figure).
   */
  coins?: number
}

/** Derive the floor-card figures from an already-computed report. */
export function intelFromReport(def: MachineDef, report: ExactRtpReport): FloorIntel {
  const topId = def.topAwardEntryId ?? null
  const top = topId === null ? undefined : report.breakdown.find(b => b.entryId === topId)
  return {
    rtp: report.rtpPerCoin,
    hitFrequency: report.hitFrequency,
    sdPerCoin: Math.sqrt(report.variancePerCoin),
    topAwardId: topId,
    topAwardProbability: top?.probability ?? null
  }
}

/**
 * Exact-report options for "what does THIS bet do" to the EDGE: stepper, Bally
 * and wheel exact math consume `coins` and recompute instantly (the wheel's
 * topper only arms at max coins, so its RTP drops ~22 points below that).
 * Video's 24⁵ enumeration is not forked per bet here — its per-coin RTP
 * doesn't depend on the line count (see labReportOpts for volatility).
 */
export function edgeOpts(def: MachineDef, coins: number | undefined): FloorIntelOptions {
  if (coins === undefined) return {}
  return def.family === 'stepper' || def.family === 'bally-em' || def.family === 'wheel' ? { coins } : {}
}

/**
 * The one bet a machine accepts, or null when the player may choose 1..maxCoins.
 * Fixed-bet video (ways / feature machines) and pachislo reject anything else
 * in the engine; the cascade cabinet is a flat-bet machine whose Grand pays
 * the whole meter regardless of stake, so a smaller bet would be a
 * player-favourable game the cabinet never offers.
 */
export function requiredBet(def: MachineDef): number | null {
  if (def.family === 'video' && def.fixedBet) return def.maxCoins
  if (def.family === 'pachislo' || def.family === 'cascade') return def.maxCoins
  return null
}

/**
 * Sim Lab report options: like edgeOpts, plus the active line count for
 * selectable-line video — RTP/coin is unchanged, but hit frequency and
 * variance per coin are not (one line is far swingier per coin than 25).
 */
export function labReportOpts(def: MachineDef, coins: number | undefined): FloorIntelOptions {
  if (coins === undefined) return {}
  if (def.family === 'video' && def.betMode.kind === 'lines' && !def.fixedBet) return { coins }
  return edgeOpts(def, coins)
}

const cache = new Map<string, FloorIntel>()

/**
 * Sync intel (tests, SSG, cheap one-offs). The interactive hot paths use
 * useExactRtp + intelFromReport instead so video-family enumeration runs in
 * the rtp.worker, off the main thread.
 */
export function floorIntel(def: MachineDef, opts: FloorIntelOptions = {}): FloorIntel {
  const key = `${def.id}:${opts.oddsLevel ?? ''}:${opts.coins ?? ''}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const report: ExactRtpReport = exactRtp(def, {
    ...(opts.oddsLevel === undefined ? {} : { oddsLevel: opts.oddsLevel }),
    ...(opts.coins === undefined ? {} : { coins: opts.coins })
  })
  const intel = intelFromReport(def, report)
  cache.set(key, intel)
  return intel
}
