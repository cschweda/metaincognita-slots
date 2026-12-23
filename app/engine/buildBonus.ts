import type {
  BuildBonusConfig, BuildLevel, FeatureEvent, MachineSessionState, RngDraw, SpinOutcome,
  VideoFeatureState, VideoMachineDef
} from './types'
import type { RandomFn } from './rng'

/** Sugar Town's building bonus: hammers turn lots into huts, houses, then castles. */

export const LOTS = 15
const TOP = 3

function draw(rand: RandomFn, draws: RngDraw[], label: string, range: number): number {
  const raw = rand()
  const value = Math.floor(raw * range)
  draws.push({ label, raw, value, range })
  return value
}

/** Opens the bonus on the session state, one hut under each hammer showing. */
export function startBuilding(
  def: VideoMachineDef, state: MachineSessionState, cells: readonly number[], coins: number
): FeatureEvent[] {
  const cfg = def.buildBonus
  if (cfg === undefined || cells.length < cfg.triggerCount) return []
  const lots = new Array<BuildLevel>(LOTS).fill(0)
  for (const c of cells) lots[c] = 1
  state.videoFeature = { kind: 'build', lots, tries: cfg.tries, coins }
  return [{ type: 'build-started', cells: [...cells], tries: cfg.tries }]
}

/** One free try: every lot that isn't a castle yet draws once, all at the same odds. */
export function buildTry(
  def: VideoMachineDef, state: MachineSessionState,
  feature: VideoFeatureState & { kind: 'build' }, rand: RandomFn
): SpinOutcome {
  const cfg = def.buildBonus!
  const draws: RngDraw[] = []
  const featureEvents: FeatureEvent[] = []
  const hit: number[] = []
  feature.lots.forEach((level, lot) => {
    if (level === TOP || draw(rand, draws, `lot${lot}-hammer`, cfg.landDenom) >= cfg.landNumer) return
    feature.lots[lot] = level + 1 as BuildLevel
    hit.push(lot)
  })
  if (hit.length > 0) {
    feature.tries = cfg.tries
    featureEvents.push({ type: 'hammers-landed', cells: hit, levels: hit.map(l => feature.lots[l]!), tries: cfg.tries })
  } else {
    feature.tries -= 1
    featureEvents.push({ type: 'build-missed', remaining: feature.tries })
  }

  const levels = [...feature.lots]
  const grid = [0, 1, 2, 3, 4].map(r =>
    levels.slice(r * 3, r * 3 + 3).map(l => l === 0 ? cfg.emptySymbol : cfg.buildings[l - 1]!.symbol))
  let totalPayout = 0
  if (feature.tries <= 0 || levels.every(l => l === TOP)) {
    const prizes = levels.map((level, lot) => {
      if (level === 0) return 0
      const inside = cfg.buildings[level - 1]!.prizes
      let pick = draw(rand, draws, `lot${lot}-prize`, inside.reduce((s, p) => s + p.weight, 0))
      return inside.find(p => (pick -= p.weight) < 0)!.credits
    })
    totalPayout = prizes.reduce((s, p) => s + p, 0)
    featureEvents.push({ type: 'build-opened', levels, prizes, totalCredits: totalPayout })
    state.videoFeature = null
  }
  return {
    machineId: def.id,
    family: 'video',
    coins: feature.coins,
    gameKind: 'respin',
    coinsIn: 0,
    stops: [],
    grid,
    wins: totalPayout === 0
      ? []
      : [{ line: 'build-bonus', entryId: 'build-bonus', symbols: [], payCredits: totalPayout, wildCount: 0, progressive: false }],
    totalPayout,
    progressiveEvents: [],
    featureEvents,
    trace: { draws }
  }
}

function binomial(n: number, p: number): number[] {
  let choose = 1
  return Array.from({ length: n + 1 }, (_, j) => {
    if (j > 0) choose = choose * (n - j + 1) / j
    return choose * p ** j * (1 - p) ** (n - j)
  })
}

export interface Street { huts: number, houses: number, castles: number, probability: number }

/** Exact odds of every street the bonus can end on, starting from `start` huts. */
export function finalStreets(cfg: BuildBonusConfig, start: number): Street[] {
  const p = cfg.landNumer / cfg.landDenom
  // reach[h][o][c] = chance the bonus ever stands at that street
  const W = LOTS + 1
  const at = (h: number, o: number, c: number): number => (h * W + o) * W + c
  const reach = new Float64Array(W ** 3)
  reach[at(start, 0, 0)] = 1
  const pmf = Array.from({ length: W }, (_, n) => binomial(n, p))
  const out: Street[] = []
  // every hammer raises the street by one level, so go through them in that order
  for (let raised = start; raised <= LOTS * TOP; raised++) {
    for (let c = 0; c * 3 <= raised; c++) {
      for (let o = 0; c * 3 + o * 2 <= raised; o++) {
        const h = raised - c * 3 - o * 2
        if (h + o + c > LOTS) continue
        const here = reach[at(h, o, c)]!
        if (here === 0) continue
        const empty = LOTS - h - o - c
        const miss = (1 - p) ** (LOTS - c)
        const stop = c === LOTS ? 1 : miss ** cfg.tries
        out.push({ huts: h, houses: o, castles: c, probability: here * stop })
        if (c === LOTS) continue
        const go = here * (1 - stop) / (1 - miss)
        for (let a = 0; a <= empty; a++) {
          for (let b = 0; b <= h; b++) {
            for (let d = a + b === 0 ? 1 : 0; d <= o; d++) {
              reach[at(h + a - b, o + b - d, c + d)]! += go * pmf[empty]![a]! * pmf[h]![b]! * pmf[o]![d]!
            }
          }
        }
      }
    }
  }
  return out
}

/** Exact first and second moments of the bonus pay, in credits, from `start` huts. */
export function buildBonusMoments(cfg: BuildBonusConfig, start: number): { mean: number, meanSq: number } {
  const inside = cfg.buildings.map(({ prizes }) => {
    const w = prizes.reduce((s, x) => s + x.weight, 0)
    const mu = prizes.reduce((s, x) => s + x.credits * x.weight, 0) / w
    return { mu, variance: prizes.reduce((s, x) => s + x.credits ** 2 * x.weight, 0) / w - mu * mu }
  })
  let mean = 0
  let meanSq = 0
  for (const s of finalStreets(cfg, start)) {
    const n = [s.huts, s.houses, s.castles]
    const m = n.reduce((sum, k, i) => sum + k * inside[i]!.mu, 0)
    const v = n.reduce((sum, k, i) => sum + k * inside[i]!.variance, 0)
    mean += s.probability * m
    meanSq += s.probability * (v + m * m)
  }
  return { mean, meanSq }
}
