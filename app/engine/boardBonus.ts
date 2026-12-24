import type {
  BoardBonusConfig, FeatureEvent, MachineSessionState, RngDraw, SpinOutcome,
  VideoFeatureState, VideoMachineDef
} from './types'
import type { RandomFn } from './rng'

/** High Roller Row's bonus: two dice, twenty spaces, and doubles roll again. */

/** Where a roll takes you, and what it collects on the way. Space 0 is the start. */
export function boardMove(cfg: BoardBonusConfig, from: number, dice: readonly [number, number]): { to: number, passed: boolean, credits: number } {
  const ahead = from + dice[0] + dice[1]
  const to = ahead % cfg.spaces.length
  const passed = ahead >= cfg.spaces.length // landing on the start counts too
  return { to, passed, credits: cfg.spaces[to]!.credits + (passed ? cfg.passCredits : 0) }
}

export function startBoard(def: VideoMachineDef, state: MachineSessionState, dice: number, coins: number): FeatureEvent[] {
  const rolls = def.boardBonus?.rolls[dice]
  if (rolls === undefined) return []
  state.videoFeature = { kind: 'board', position: 0, rolls, won: 0, coins }
  return [{ type: 'board-started', dice, rolls }]
}

export function boardRoll(
  def: VideoMachineDef, state: MachineSessionState,
  feature: VideoFeatureState & { kind: 'board' }, rand: RandomFn
): SpinOutcome {
  const cfg = def.boardBonus!
  const draws: RngDraw[] = []
  const die = (n: number): number => {
    const raw = rand()
    const value = Math.floor(raw * 6)
    draws.push({ label: `die${n}`, raw, value, range: 6 })
    return value + 1
  }
  const dice: [number, number] = [die(1), die(2)]
  const from = feature.position
  const { to, passed, credits } = boardMove(cfg, from, dice)
  const doubles = dice[0] === dice[1]
  if (!doubles) feature.rolls -= 1
  feature.position = to
  feature.won += credits
  const featureEvents: FeatureEvent[] = [{
    type: 'dice-rolled', dice, from, to, passed, credits, doubles, rolls: feature.rolls, won: feature.won
  }]
  if (feature.rolls <= 0) {
    featureEvents.push({ type: 'board-ended', totalCredits: feature.won })
    state.videoFeature = null
  }
  return {
    machineId: def.id,
    family: 'video',
    coins: feature.coins,
    gameKind: 'respin',
    coinsIn: 0,
    stops: [],
    grid: [0, 1, 2, 3, 4].map(() => [cfg.emptySymbol, cfg.emptySymbol, cfg.emptySymbol]),
    wins: credits === 0
      ? []
      : [{ line: 'board-bonus', entryId: 'board-bonus', symbols: [], payCredits: credits, wildCount: 0, progressive: false }],
    totalPayout: credits,
    progressiveEvents: [],
    featureEvents,
    trace: { draws }
  }
}

/**
 * Exact first and second moments of a whole bonus, in credits. V(space, rolls)
 * follows from the 36 equally likely throws; doubles lead back to the same number
 * of rolls, so each level is settled by repetition (it shrinks sixfold a pass).
 */
export function boardBonusMoments(cfg: BoardBonusConfig, rolls: number): { mean: number, meanSq: number } {
  const n = cfg.spaces.length
  let mean = new Float64Array(n)
  let sq = new Float64Array(n)
  for (let r = 1; r <= rolls; r++) {
    const m = new Float64Array(n)
    const s = new Float64Array(n)
    for (let pass = 0; pass < 40; pass++) {
      for (let from = 0; from < n; from++) {
        let em = 0
        let es = 0
        for (let a = 1; a <= 6; a++) {
          for (let b = 1; b <= 6; b++) {
            const { to, credits } = boardMove(cfg, from, [a, b])
            const laterMean = (a === b ? m : mean)[to]!
            em += credits + laterMean
            es += credits * credits + 2 * credits * laterMean + (a === b ? s : sq)[to]!
          }
        }
        m[from] = em / 36
        s[from] = es / 36
      }
    }
    mean = m
    sq = s
  }
  return { mean: mean[0]!, meanSq: sq[0]! }
}
