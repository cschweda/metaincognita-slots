import type {
  FeatureEvent, MachineSessionState, PotBonusConfig, PotEffect, RngDraw, SpinOutcome,
  SymbolId, VideoFeatureState, VideoMachineDef
} from './types'
import type { RandomFn } from './rng'

/** The collection-pots coin bonus: play and exact moments. */

const REELS = 5

export const potBoard = (cfg: PotBonusConfig, boiled: readonly PotEffect[]): { rows: number, cells: number, tries: number } => {
  const rows = cfg.rows + (boiled.includes('row') ? 1 : 0)
  return { rows, cells: rows * REELS, tries: cfg.tries + (boiled.includes('try') ? 1 : 0) }
}

function draw(rand: RandomFn, draws: RngDraw[], label: string, range: number): number {
  const raw = rand()
  const value = Math.floor(raw * range)
  draws.push({ label, raw, value, range })
  return value
}

function coinValue(cfg: PotBonusConfig, rand: RandomFn, draws: RngDraw[], cell: number): number {
  let pick = draw(rand, draws, `coin-value-cell${cell}`, cfg.coinValues.reduce((s, v) => s + v.weight, 0))
  for (const v of cfg.coinValues) {
    pick -= v.weight
    if (pick < 0) return v.credits
  }
  return cfg.coinValues[cfg.coinValues.length - 1]!.credits
}

/** One draw per visible pot coin; if any pot boils, the bonus opens on the session state. */
export function rollPots(
  def: VideoMachineDef, state: MachineSessionState, grid: SymbolId[][],
  coins: number, rand: RandomFn, draws: RngDraw[]
): FeatureEvent[] {
  const cfg = def.potBonus
  if (cfg === undefined) return []
  const hit = new Set<PotEffect>()
  grid.forEach((col, r) => col.forEach((sym, row) => {
    const pot = cfg.pots.find(p => p.symbol === sym)
    if (pot !== undefined && draw(rand, draws, `pot-${pot.effect}-r${r + 1}c${row + 1}`, cfg.boilDenom) === 0) hit.add(pot.effect)
  }))
  if (hit.size === 0) return []

  const boiled = cfg.pots.map(p => p.effect).filter(e => hit.has(e))
  const { rows, cells, tries } = potBoard(cfg, boiled)
  const locked: (number | null)[] = new Array(cells).fill(null)
  const free = locked.map((_, i) => i)
  const at: number[] = []
  for (let i = 0; i < cfg.startCoins; i++) {
    const cell = free.splice(draw(rand, draws, `start-coin${i + 1}`, free.length), 1)[0]!
    locked[cell] = coinValue(cfg, rand, draws, cell)
    at.push(cell)
  }
  state.videoFeature = { kind: 'potBonus', boiled, rows, locked, tries, coins }
  return [
    { type: 'pots-boiled', effects: boiled, rows, tries },
    { type: 'pot-coins-locked', cells: at, credits: at.map(c => locked[c]!) }
  ]
}

/** One free try: every empty cell draws once. Outcomes mirror hold-and-spin respins. */
export function potBonusTry(
  def: VideoMachineDef, state: MachineSessionState,
  feature: VideoFeatureState & { kind: 'potBonus' }, rand: RandomFn
): SpinOutcome {
  const cfg = def.potBonus!
  const draws: RngDraw[] = []
  const featureEvents: FeatureEvent[] = []
  const landed: number[] = []
  feature.locked.forEach((v, cell) => {
    if (v !== null || draw(rand, draws, `cell${cell}-try`, cfg.landDenom) >= cfg.landNumer) return
    feature.locked[cell] = coinValue(cfg, rand, draws, cell)
    landed.push(cell)
  })
  const filled = feature.locked.every(v => v !== null)
  if (landed.length > 0) {
    feature.tries = potBoard(cfg, feature.boiled).tries
    featureEvents.push(
      { type: 'pot-coins-locked', cells: landed, credits: landed.map(c => feature.locked[c]!) },
      { type: 'pot-tries-reset', tries: feature.tries })
  } else {
    feature.tries -= 1
    featureEvents.push({ type: 'pot-try-missed', remaining: feature.tries })
  }

  let totalPayout = 0
  if (filled || feature.tries <= 0) {
    const doubled = feature.boiled.includes('double')
    totalPayout = feature.locked.reduce<number>((s, v) => s + (v ?? 0), 0) * (doubled ? 2 : 1)
    featureEvents.push({ type: 'pot-bonus-ended', totalCredits: totalPayout, doubled, filled })
    state.videoFeature = null
  }
  return {
    machineId: def.id,
    family: 'video',
    coins: feature.coins,
    gameKind: 'respin',
    coinsIn: 0,
    stops: [],
    grid: Array.from({ length: REELS }, (_, r) => feature.locked
      .slice(r * feature.rows, (r + 1) * feature.rows).map(v => v === null ? cfg.emptySymbol : cfg.coinSymbol)),
    wins: totalPayout === 0
      ? []
      : [{ line: 'pot-bonus', entryId: 'pot-bonus', symbols: [], payCredits: totalPayout, wildCount: 0, progressive: false }],
    totalPayout,
    progressiveEvents: [],
    featureEvents,
    trace: { draws }
  }
}

/** Exact distribution of the final coin count: P[k] for k = 0..cells. */
export function potFinalCounts(cfg: PotBonusConfig, boiled: readonly PotEffect[]): number[] {
  const { cells, tries } = potBoard(cfg, boiled)
  const p = cfg.landNumer / cfg.landDenom
  const out: number[] = new Array(cells + 1).fill(0)
  const reach: number[] = new Array(cells + 1).fill(0)
  reach[cfg.startCoins] = 1
  for (let k = cfg.startCoins; k <= cells; k++) {
    const empty = cells - k
    if (empty === 0) {
      out[k] = reach[k]!
      break
    }
    const miss = (1 - p) ** empty
    const stop = miss ** tries
    out[k] = reach[k]! * stop
    // leaving k means at least one coin landed on some try: binomial, given not zero
    let choose = 1
    for (let j = 1; j <= empty; j++) {
      choose = choose * (empty - j + 1) / j
      reach[k + j]! += reach[k]! * (1 - stop) * choose * p ** j * (1 - p) ** (empty - j) / (1 - miss)
    }
  }
  return out
}

/** Exact first and second moments of the bonus pay, in credits. */
export function potBonusMoments(cfg: PotBonusConfig, boiled: readonly PotEffect[]): { mean: number, meanSq: number } {
  const w = cfg.coinValues.reduce((s, v) => s + v.weight, 0)
  const mu = cfg.coinValues.reduce((s, v) => s + v.credits * v.weight, 0) / w
  const m2 = cfg.coinValues.reduce((s, v) => s + v.credits ** 2 * v.weight, 0) / w
  const x = boiled.includes('double') ? 2 : 1
  let mean = 0
  let meanSq = 0
  potFinalCounts(cfg, boiled).forEach((pk, k) => {
    mean += pk * x * k * mu
    meanSq += pk * x * x * (k * (m2 - mu * mu) + (k * mu) ** 2)
  })
  return { mean, meanSq }
}

export interface PotScenario { boiled: PotEffect[], probability: number }

/** Every way pots can boil, given how many of each coin are showing. Independent by pot. */
export function potScenarios(cfg: PotBonusConfig, showing: readonly number[]): PotScenario[] {
  return Array.from({ length: 2 ** cfg.pots.length }, (_, mask) => ({
    boiled: cfg.pots.filter((_, i) => mask & (1 << i)).map(p => p.effect),
    probability: cfg.pots.reduce((acc, _, i) => {
      const quiet = (1 - 1 / cfg.boilDenom) ** showing[i]!
      return acc * (mask & (1 << i) ? 1 - quiet : quiet)
    }, 1)
  })).slice(1)
}
