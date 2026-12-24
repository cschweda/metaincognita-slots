// Single source of truth for engine types. Pure data + pure functions only —
// nothing in app/engine may import from Vue, Nuxt, or Pinia.

export type MachineFamily = 'stepper' | 'bally-em' | 'video' | 'pachislo' | 'blackjack-reel' | 'lock-reel' | 'cascade' | 'wheel'

export type SymbolId = string

// ---------- paytables ----------

/** Stepper award. Resolution: every entry is tested, HIGHEST pay wins. */
export type StepperAward
  = | { id: string, kind: 'allWild', pay: number }
    | { id: string, kind: 'allSame', symbol: SymbolId, pay: number, progressiveAtMaxCoins?: boolean }
    | { id: string, kind: 'anyOf', symbols: SymbolId[], pay: number }
    | { id: string, kind: 'count', symbol: SymbolId, n: number, pay: number }

/**
 * Bally-EM award. Resolution: first matching entry wins; `run` matches on
 * EXACT left-run length (list every length separately).
 */
export type BallyAward
  = | { id: string, kind: 'run', symbol: SymbolId, length: number, orMore?: true, pay: number, progressive?: 'live' | 'maxCoins' }
    | { id: string, kind: 'allOf', symbol: SymbolId, pay: number }
// orMore: this length or longer (otherwise the run must be exactly this long)
// progressive: 'live'      → pays the live meter of the dual controller (any coin level)
// progressive: 'maxCoins'  → pays the single meter at max coins, else pay × coins

/** Video line/ways award: exact run length 3..5 anchored on reel 1. */
export interface VideoPayEntry {
  id: string
  symbol: SymbolId
  length: 3 | 4 | 5
  /** per 1-coin line bet (lines mode) or per way-unit (ways mode) */
  pay: number
}

export interface ScatterConfig {
  symbol: SymbolId
  /** pays by count of reels showing the scatter, x TOTAL bet */
  pays: Record<number, number>
  /** visible-reel count that triggers free spins (null = pays only) */
  triggerCount: number | null
}

export interface FreeSpinsConfig {
  count: number
  multiplier: number
  /** another triggerCount scatters during free spins adds `count` more spins */
  retrigger: boolean
  /**
   * Ways machines: in free games every wild lands as one of these instead (one
   * draw each). Its multiplier scales each way running through it, and wilds on
   * different reels multiply each other. Declared in `symbols`, never on strips.
   */
  wildMults?: WildMult[]
}

export interface WildMult {
  symbol: SymbolId
  mult: number
  weight: number
}

/** A credit gem: sticks a credit value to its cell. */
export interface OrbCreditEntry {
  /** credits at maxCoins bet */
  credits: number
  weight: number
  label?: 'mini' | 'minor' | 'major'
}

/** A Gargoyle's-Eye-style gem: carries an additive multiplier face, no credits. */
export interface OrbMultiplierEntry {
  /** additive multiplier face (>= 2); collected faces sum and scale the credit total */
  mult: number
  weight: number
}

export type OrbValueEntry = OrbCreditEntry | OrbMultiplierEntry

/** A locked hold-and-spin perch: a credit gem or a Gargoyle's-Eye multiplier gem. */
export type LockedCell = { credits: number, label?: 'mini' | 'minor' | 'major' } | { mult: number }

/**
 * Hold-and-spin (orb) feature configuration.
 * Filling all 15 cells pays the percent progressive (the Grand).
 */
export interface HoldAndSpinConfig {
  orbSymbol: SymbolId
  /** total visible orbs that lock and start the feature (15-cell grid) */
  triggerCount: number
  respins: number
  /** per unlocked cell, per respin: P(orb) = respinOrbNumer / respinOrbDenom */
  respinOrbNumer: number
  respinOrbDenom: number
  orbValues: OrbValueEntry[]
  /** what unlocked cells show in respin grids (declared in symbols, never on strips) */
  emptySymbol: SymbolId
}

/** What a boiling pot does to the coin bonus. */
export type PotEffect = 'double' | 'row' | 'try'

/**
 * Collection pots (three-pot coin bonus). Every pot coin that lands on a paid
 * spin has the same 1 in `boilDenom` chance to boil its pot, whatever the pot
 * looks like. Any boiling pot starts the bonus; several can boil at once.
 */
export interface PotBonusConfig {
  /** one coin symbol per pot; at most one of each per strip */
  pots: { symbol: SymbolId, effect: PotEffect }[]
  boilDenom: number
  /** coins already locked when the bonus opens */
  startCoins: number
  /** rows on the bonus board; the 'row' pot adds one */
  rows: number
  /** misses in a row that end the bonus; the 'try' pot adds one */
  tries: number
  /** per empty cell, per try: P(coin) = landNumer / landDenom */
  landNumer: number
  landDenom: number
  coinValues: { credits: number, weight: number }[]
  /** what bonus cells show (declared in symbols, never on strips) */
  coinSymbol: SymbolId
  emptySymbol: SymbolId
}

/** 0 an empty lot, then hut, house and castle. */
export type BuildLevel = 0 | 1 | 2 | 3

/**
 * A street of 15 lots (one per cell). Enough hammers on a paid spin put up that
 * many huts and start the bonus; on every free try each lot below a castle has
 * the same chance of a hammer, which raises it one level and restores the tries.
 * When the tries run out every building opens and pays a prize drawn from its own
 * list.
 */
export interface BuildBonusConfig {
  /** the hammer, on the strips */
  symbol: SymbolId
  triggerCount: number
  tries: number
  /** per lot, per try: P(hammer) = landNumer / landDenom */
  landNumer: number
  landDenom: number
  /** hut, house, castle (symbols declared in `symbols`, never on strips) */
  buildings: [Building, Building, Building]
  emptySymbol: SymbolId
}
/**
 * High Roller Row's board: dice on the reels buy rolls, two real dice move you
 * round `spaces`, and doubles roll again without using one up.
 */
export interface BoardBonusConfig {
  /** the dice, on the strips */
  symbol: SymbolId
  /** rolls by number of dice showing; fewer than the smallest key starts nothing */
  rolls: Record<number, number>
  /** paid each time you pass or land on space 0 */
  passCredits: number
  /** space 0 is the start and pays only passCredits */
  spaces: { name: string, credits: number }[]
  emptySymbol: SymbolId
}
export interface Building {
  symbol: SymbolId
  prizes: { credits: number, weight: number }[]
}

/**
 * Giant symbols: on some paid spins, and on every free game, the three middle
 * reels turn as one and stop on a single 3x3 symbol drawn from this list.
 */
export interface GiantConfig {
  /** P(giant) on a paid spin = numer / denom */
  numer: number
  denom: number
  symbols: { symbol: SymbolId, weight: number }[]
}

// ---------- progressives (Bally FO-5140 semantics) ----------

export interface RateStep {
  /** live coins counted before one increment fires */
  coinsPer: number
  /** credits added per increment */
  amount: number
}

export interface MeterConfig {
  reset: number
  max: number
  rate1: RateStep
  /** once value >= rate1Limit, rate2 applies */
  rate1Limit: number
  rate2: RateStep
}

export interface DualProgressiveConfig {
  kind: 'dual'
  upper: MeterConfig
  lower: MeterConfig
  /** coins-in before the live jackpot toggles (FO-5140: 1–255) */
  coinsPerToggle: number
}

export interface SingleProgressiveConfig {
  kind: 'single'
  meter: MeterConfig
}

export interface PercentProgressiveConfig {
  kind: 'percent'
  reset: number
  max: number
  /** fraction of coin-in fed to the meter, e.g. 0.01 */
  feedRate: number
}

export type ProgressiveConfig
  = DualProgressiveConfig | SingleProgressiveConfig | PercentProgressiveConfig

export interface DualProgressiveState {
  kind: 'dual'
  upper: number
  lower: number
  live: 'upper' | 'lower'
  coinsTowardToggle: number
  /** live-coin counters per meter (FO-5140: NOT reset on jackpot hit) */
  upperCoins: number
  lowerCoins: number
}

export interface SingleProgressiveState {
  kind: 'single'
  value: number
  coins: number
}

export interface PercentProgressiveState {
  kind: 'percent'
  value: number
}

export type ProgressiveState
  = DualProgressiveState | SingleProgressiveState | PercentProgressiveState

// ---------- machines ----------

export interface MachineDefBase {
  id: string
  name: string
  family: MachineFamily
  /** denomination of one coin/credit, in cents */
  denominationCents: number
  maxCoins: number
  /** breakdown entryId shown as "Top award 1 in X" on the floor card (omit to hide the row) */
  topAwardEntryId?: string
  /** symbol id → display label + optional icon id (see components/game/symbols/registry) */
  symbols: Record<SymbolId, { label: string, icon?: string }>
  /** prose history connecting the machine to its real-world archetype */
  history: string
}

export interface StepperMachineDef extends MachineDefBase {
  family: 'stepper'
  /** physical strip per reel (length = physical stop count, e.g. 22) */
  physicalStrips: SymbolId[][]
  /**
   * Telnaes virtual reel per physical reel: array of physical stop indices.
   * The RNG draws uniformly over this array; symbol weights = how often each
   * symbol's stops appear here. (Telnaes patent US 4,448,419.)
   */
  virtualMaps: number[][]
  wildSymbol: SymbolId | null
  /** pay multiplier applied per wild in a winning allSame/anyOf line */
  wildMultiplier: number
  paytable: StepperAward[]
  progressive: PercentProgressiveConfig | null
}

/** One wedge of the Wonder Wheel topper: drawn equal-sized, weighted unequal. */
export interface WheelWedge {
  /** fixed credit award (NOT multiplied by coins — the classic 1996 contract) */
  credits: number
  /** integer draw weight; visual share is 1/24 each, TRUE odds are weight/Σweights */
  weight: number
}

/**
 * The `wheel` family (Wheel-of-Fortune 1996 archetype): a 3-reel Telnaes
 * stepper base whose reel-3 WHEEL symbol — at MAX COINS only — arms a free
 * weighted-wedge topper draw consumed through the ordinary spin() path.
 */
export interface WheelMachineDef extends MachineDefBase {
  family: 'wheel'
  physicalStrips: SymbolId[][]
  virtualMaps: number[][]
  wildSymbol: SymbolId | null
  wildMultiplier: number
  paytable: StepperAward[]
  /** the trigger symbol; validator enforces reel 3 only */
  wheelSymbol: SymbolId
  /** exactly 24 wedges (validator-enforced) */
  wedges: WheelWedge[]
  progressive: null
}

export interface BallyEmMachineDef extends MachineDefBase {
  family: 'bally-em'
  /** physical stop count per reel (uniform random — no weighting, pre-Telnaes) */
  stops: number
  strips: SymbolId[][]
  /**
   * 'lines': coin k activates payline k (1=center, 2=+top, 3=+bottom), pays per line.
   * 'multiplier': center line only, pays × coins.
   */
  payMode: 'lines' | 'multiplier'
  paytable: BallyAward[]
  progressive: DualProgressiveConfig | SingleProgressiveConfig | null
}

export interface VideoMachineDef extends MachineDefBase {
  family: 'video'
  /** 5 circular strips; window = 3 consecutive cells; all strips same length */
  strips: SymbolId[][]
  /**
   * 'lines': coins = active line count, lines[i] = row per reel (0 top..2 bottom).
   * 'ways': left-anchored any-adjacent ways; maxCoins buys all ways.
   */
  betMode: { kind: 'lines', lines: number[][] } | { kind: 'ways' }
  /** true => spin() only accepts coins === maxCoins (feature-bearing machines) */
  fixedBet: boolean
  /** boxes showing on each reel; 3 when absent */
  rows?: 3 | 4
  /** never on reel-1 strips (anchoring rule, validator-enforced) */
  wildSymbol: SymbolId | null
  scatter: ScatterConfig | null
  freeSpins: FreeSpinsConfig | null
  holdAndSpin: HoldAndSpinConfig | null
  /** collection pots; absent on machines without them */
  potBonus?: PotBonusConfig
  /** the building bonus; absent on machines without it */
  buildBonus?: BuildBonusConfig
  /** the dice board; absent on machines without it */
  boardBonus?: BoardBonusConfig
  /** joined middle reels; absent on machines without them */
  giant?: GiantConfig
  paytable: VideoPayEntry[]
  /** Thunder Vault Grand; null for machines without one */
  progressive: PercentProgressiveConfig | null
}

export type PachisloFlag
  = 'cherry-top' | 'cherry-mid' | 'cherry-bot' | 'watermelon' | 'bell' | 'replay' | 'reg' | 'big'

/** Per-level lottery rates, integer counts out of 16384. */
export interface PachisloLevelRates {
  bell: number
  reg: number
  big: number
}

export interface PachisloMachineDef extends MachineDefBase {
  family: 'pachislo'
  /** 3 strips x 21 stops */
  strips: SymbolId[][]
  /** max forward slip from the press position (4 on real hardware) */
  slip: number
  /** which symbol plays which role in combos/control */
  roles: {
    cherry: SymbolId
    watermelon: SymbolId
    bell: SymbolId
    replay: SymbolId
    seven: SymbolId
    /** REG combo = seven seven bar */
    bar: SymbolId
    blank: SymbolId
  }
  /** level-independent lottery rates /16384 (cherry is per ROW; x3 rows total) */
  baseRates: { cherryPerRow: number, watermelon: number, replay: number }
  /** index 0..5 = operator levels 1..6 */
  oddsLevels: PachisloLevelRates[]
  /** 1-based; the level a fresh session starts at */
  defaultOddsLevel: number
  pays: { cherryPerLine: number, watermelon: number, bell: number, bonusLined: number }
  jac: { perRound: number, pay: number, cost: number }
  bigRounds: number
  interlude: { bellWeight: number, endWeight: number, weightDenom: number, bellPay: number, maxBells: number, cost: number }
  progressive: null
}

export interface BlackjackReelMachineDef extends MachineDefBase {
  family: 'blackjack-reel'
  /** 5 reels. Reels 0–1 are the deal: all 'CARD'. Reels 2–4 are the climb: 'CLIMB'/'CRASH' only. */
  reels: SymbolId[][]
  /** the climb symbol id (a successful climb multiplies by velocity) */
  climbSymbol: SymbolId
  /** the crash symbol id (instant total loss) */
  crashSymbol: SymbolId
  /** launch multiplier by running total — descending atLeast thresholds; MUST include a catch-all (atLeast <= 0) */
  launchTable: { atLeast: number, mult: number }[]
  /** climb velocity by 2-card total — descending atLeast thresholds; MUST include a catch-all (atLeast <= 0) */
  velocityTable: { atLeast: number, mult: number }[]
  /** launch multiplier for a 2-card natural 21 (a premium over launchTable at 21) */
  naturalLaunch: number
  progressive: null
}

export interface BlackjackReelSessionState {
  phase: 'idle' | 'spinning' | 'resolved'
  /** the dealt strips for this hand (CARD resolved to deck ids; CLIMB/CRASH kept) */
  reelStrips: SymbolId[][]
  /** landed symbol per reel; null until that reel is stopped */
  landed: (SymbolId | null)[]
  /** index of the next reel to stop (0..5) */
  idx: number
  /** dealt cards in stop order (<= 2) */
  hand: SymbolId[]
  /** climb rate per surviving climb reel (set when reel 1 locks); 0 before */
  velocity: number
  /** current multiplier (float): 1 idle, launch after the deal, x velocity per climb */
  multiplier: number
  /** a climb reel landed CRASH (terminal loss) */
  crashed: boolean
  /** a 2-card 21 (natural) — drives the special launch + display */
  natural: boolean
  /** coins wagered (the ante; locks the payout scale) */
  ante: number
}

export interface LockReelMachineDef extends MachineDefBase {
  family: 'lock-reel'
  /** grid rows (4) */
  rows: number
  /** five strips of symbol ids (cash ids, prize ids, SEVEN, BLANK) */
  reels: SymbolId[][]
  /**
   * Five DEDICATED bonus strips (cash ids, SEVEN, BLANK — NO prize/GRAND
   * symbols). Respins draw a single symbol per still-empty cell from these,
   * independent of the sparse base `reels`, with a much higher non-blank density
   * so the hold-and-spin actually locks cash and can fill the grid. The GRAND is
   * never on a strip — it is the grid-fill award only (`bonus.grandOnFill`).
   */
  bonusReels: SymbolId[][]
  /** symbol id -> credit value per coin (e.g. CASH25 -> 25) */
  cashValues: Record<string, number>
  /** MINI/MAJOR/GRAND -> credit value per coin */
  prizes: Record<string, number>
  /** 'SEVEN' */
  sevenSymbol: SymbolId
  /** 'BLANK' */
  blankSymbol: SymbolId
  /** grandOnFill = a prize id */
  bonus: { respins: number, sevenUpgrade: number, grandOnFill: string }
  progressive: null
}

export interface LockReelSessionState {
  phase: 'idle' | 'spinning' | 'bonus' | 'resolved'
  /** [reel][row], null = unstopped/empty */
  grid: (SymbolId | null)[][]
  /** reels stopped (0..5) */
  idx: number
  sevenCount: number
  /** running locked-cash credits (per coin) */
  collectCredits: number
  /** bonus */
  respinsLeft: number
  /** coins */
  ante: number
}

/**
 * One count tier of a cascade scatter pay. A symbol pays its highest matching
 * tier by grid count (first match from the TOP of a descending scan).
 */
export interface CascadeTier {
  /** pays when the symbol's grid count is >= this (>= def.minMatch) */
  countAtLeast: number
  /** credits PER COIN paid at this tier (coin-linear; × chain multiplier at tumble) */
  pay: number
}

/**
 * Cascade / tumble machine (Temple of Gold). NON-INTERACTIVE: the whole tumble
 * chain resolves inside one spin() call. Each cell is an independent weighted
 * draw; a symbol landing >= minMatch times anywhere on the grid pays (scatter /
 * pay-anywhere), those cells shatter and refill, and each successive tumble
 * climbs the multiplier ladder — all one bet. A rare idol scatter feeds the
 * percent Grand. Exact RTP via absorbing-Markov DP over symbol-count states.
 */
export interface CascadeMachineDef extends MachineDefBase {
  family: 'cascade'
  cols: number
  rows: number
  /** integer draw weights per cell, keyed by paying-symbol id AND the idol id */
  weights: Record<SymbolId, number>
  /** a symbol pays when its grid count reaches this threshold */
  minMatch: number
  /** per paying-symbol id: ascending count tiers (each countAtLeast >= minMatch) */
  paytable: Record<SymbolId, CascadeTier[]>
  /** chain k (1-based) multiplies its pay by ladder[min(k, len) - 1] */
  multiplierLadder: number[]
  /** hard cap on winning chains per spin (bounds the tumble; keeps exact RTP tractable) */
  maxTumbles: number
  /** non-paying scatter symbol that triggers the Grand (never in paytable) */
  idolSymbol: SymbolId
  /** >= grandTrigger idols on a grid awards the Grand meter (once per spin) */
  grandTrigger: number
  /** the percent Grand (Thunder Vault pattern), or null */
  progressive: PercentProgressiveConfig | null
}

export type MachineDef = StepperMachineDef | BallyEmMachineDef | VideoMachineDef | PachisloMachineDef | BlackjackReelMachineDef | LockReelMachineDef | CascadeMachineDef | WheelMachineDef

// ---------- spin results ----------

export type VideoFeatureState
  = | {
    kind: 'freeSpins'
    remaining: number
    multiplier: number
    /** the triggering bet, replayed at cost 0 */
    coins: number
  }
  | {
    kind: 'holdAndSpin'
    /** 15 cells (cell = reel*3 + row); null = unlocked. A cell is a credit gem or a multiplier gem. */
    locked: (LockedCell | null)[]
    respins: number
    coins: number
  }
  | {
    kind: 'potBonus'
    /** effects of the pots that boiled */
    boiled: PotEffect[]
    rows: number
    /** credits per cell (cell = reel*rows + row); null = empty */
    locked: (number | null)[]
    tries: number
    coins: number
  }
  | {
    kind: 'build'
    /** 15 lots (lot = reel*3 + row) */
    lots: BuildLevel[]
    tries: number
    coins: number
  }
  | {
    kind: 'board'
    position: number
    rolls: number
    /** collected so far, already paid */
    won: number
    coins: number
  }

export interface PachisloBonusState {
  type: 'reg' | 'big'
  /** 1-based JAC round */
  round: number
  jacLeft: number
  /** non-null while playing an increased-odds interlude (between BIG rounds) */
  interlude: { index: 1 | 2, bells: number } | null
}

export interface PachisloSessionState {
  /** 1-based operator level, set by the in-app operator key */
  oddsLevel: number
  /** stocked small flags, FIFO (cherry rows, watermelon, bell, replay) */
  smallQueue: PachisloFlag[]
  /** stocked bonus flags, FIFO */
  bonusQueue: ('reg' | 'big')[]
  /**
   * A realized replay makes the next normal game free (coinsIn = 0). The
   * engine enforces the constant full bet: every normal game is called with
   * maxCoins tokens; the free replay inherits that bet automatically.
   */
  replayNext: boolean
  bonus: PachisloBonusState | null
}

/** wheel family: a pending topper spin (the next spin is the free wheel resolve) */
export interface WheelSessionState {
  pending: boolean
}

export interface MachineSessionState {
  progressive: ProgressiveState | null
  videoFeature: VideoFeatureState | null
  pachislo: PachisloSessionState | null
  blackjackReel: BlackjackReelSessionState | null
  lockReel: LockReelSessionState | null
  wheel: WheelSessionState | null
}

export interface RngDraw {
  label: string
  /** raw uniform in [0,1) */
  raw: number
  /** integer result derived from raw */
  value: number
  /** size of the integer range */
  range: number
}

export interface VirtualStopTrace {
  reel: number
  virtualIndex: number
  virtualSize: number
  physicalStop: number
  symbol: SymbolId
  /** entries in the virtual map landing on this symbol (the Telnaes weight) */
  weight: number
}

export interface SpinTrace {
  draws: RngDraw[]
  /** stepper only */
  virtualStops?: VirtualStopTrace[]
  /** pachislo only: per reel — where the player pressed, where control stopped, why */
  presses?: { reel: number, press: number, stop: number, slipUsed: number, target: string | null }[]
}

export interface LineWin {
  /** payline label: 'payline' (steppers), 'center' | 'top' | 'bottom' (bally) */
  line: string
  entryId: string
  symbols: SymbolId[]
  payCredits: number
  wildCount: number
  progressive: boolean
}

export interface ProgressiveEvent {
  type: 'hit'
  meter: 'upper' | 'lower' | 'single' | 'percent'
  amountCredits: number
}

/**
 * 'base' = paid base-game spin (steppers, bally-em, video); 'free-spin'/'respin' = zero-cost feature spins;
 * 'normal' = paid (or replay-free) pachislo lottery game; 'jac'/'interlude' =
 * pachislo bonus games. Steppers/bally are always 'base'. Simulation counts
 * cycles over base/normal games only.
 */
export type GameKind = 'base' | 'free-spin' | 'respin' | 'normal' | 'jac' | 'interlude' | 'deal' | 'wheel'

export type FeatureEvent
  = | { type: 'free-spins-triggered', count: number, multiplier: number }
    | { type: 'free-spins-retriggered', added: number, remaining: number }
    | { type: 'free-spin-consumed', remaining: number }
    | { type: 'orbs-locked', cells: number[], credits: number[] }
    | { type: 'mult-orbs-locked', cells: number[], mults: number[] }
    | { type: 'respins-reset', respins: number }
    | { type: 'respin-missed', remaining: number }
    | { type: 'hold-and-spin-ended', totalCredits: number, filled: boolean }
    // collection pots (Potion Party)
    | { type: 'pots-boiled', effects: PotEffect[], rows: number, tries: number }
    | { type: 'pot-coins-locked', cells: number[], credits: number[] }
    | { type: 'pot-tries-reset', tries: number }
    | { type: 'pot-try-missed', remaining: number }
    | { type: 'pot-bonus-ended', totalCredits: number, doubled: boolean, filled: boolean }
    // the building bonus (Sugar Town)
    | { type: 'build-started', cells: number[], tries: number }
    | { type: 'hammers-landed', cells: number[], levels: BuildLevel[], tries: number }
    | { type: 'build-missed', remaining: number }
    | { type: 'build-opened', levels: BuildLevel[], prizes: number[], totalCredits: number }
    // the dice board (High Roller Row)
    | { type: 'board-started', dice: number, rolls: number }
    | { type: 'dice-rolled', dice: [number, number], from: number, to: number, passed: boolean, credits: number, doubles: boolean, rolls: number, won: number }
    | { type: 'board-ended', totalCredits: number }
    // the middle reels turned as one (Yeti Peak)
    | { type: 'giant-landed', symbol: SymbolId }
    | { type: 'flag-drawn', flag: PachisloFlag }
    | { type: 'flag-stocked', flag: PachisloFlag, queueDepth: number }
    | { type: 'flag-realized', flag: PachisloFlag }
    | { type: 'replay-granted' }
    | { type: 'bonus-started', bonus: 'reg' | 'big' }
    | { type: 'jac-round-complete', round: number }
    | { type: 'interlude-started', index: 1 | 2 }
    | { type: 'interlude-ended', index: 1 | 2, bells: number }
    | { type: 'bonus-ended', bonus: 'reg' | 'big' }
    // blackjack-reel (Flameout 21 crash) events
    | { type: 'cards-dealt', strips: SymbolId[][] }
    | { type: 'reel-stopped', reel: number, symbol: SymbolId }
    | { type: 'launch', reel: number, total: number, multiplier: number, velocity: number, natural: boolean }
    | { type: 'climb', reel: number, multiplier: number }
    | { type: 'crash', reel: number, multiplier: number }
    | { type: 'cash-out', reel: number, multiplier: number, payout: number }
    | { type: 'topped-out', multiplier: number, payout: number }
    // lock-reel (Stop & Lock 777 cash-collect) events
    | { type: 'column-locked', reel: number, locked: SymbolId[] }
    | { type: 'cash-locked', credits: number }
    | { type: 'seven-locked', count: number }
    | { type: 'bonus-triggered' }
    | { type: 'respin', left: number }
    | { type: 'grand' }
    | { type: 'collect', credits: number }
    // wheel (Wonder Wheel topper) events
    | { type: 'wheel-armed' }
    | { type: 'wheel-wasted' }
    | { type: 'wheel-landed', wedgeIndex: number, credits: number }

/**
 * One tumble of a cascade spin, in play order, for UI animation. Step 0's grid
 * is the initial drop; each step records the winners scored on THAT grid (the
 * cells about to shatter), the chain index + ladder multiplier applied, and the
 * idol scatter count. The post-tumble grid is the next step's `grid` (or the
 * SpinOutcome.grid for the final, no-win settle).
 */
export interface CascadeStep {
  /** the grid this tumble is scored on (winners are about to shatter) */
  grid: SymbolId[][]
  /** winning symbols scored on this grid (empty on the final settle step) */
  wins: LineWin[]
  /** 1-based chain index */
  chain: number
  /** ladder multiplier applied to this chain's pays */
  chainMult: number
  /** idol scatter count on this grid */
  idolCount: number
}

export interface SpinOutcome {
  machineId: string
  family: MachineFamily
  coins: number
  gameKind: GameKind
  /** actual cost of THIS spin: 0 for free spins/respins/replay games, jac/interlude cost during bonuses */
  coinsIn: number
  /**
   * Strip stop index per reel. Semantics by family: bally-em & video = the
   * TOP-ROW cell index (rows are stop, stop+1, stop+2); stepper = the payline
   * cell index (rows are stop-1, stop, stop+1); pachislo = the top-row cell
   * index AFTER control/slip resolution; video hold-and-spin respins = empty array (no strip stops).
   */
  stops: number[]
  /** grid[reel] = visible symbols; bally rows [top, center, bottom], stepper [above, payline, below] */
  grid: SymbolId[][]
  wins: LineWin[]
  totalPayout: number
  progressiveEvents: ProgressiveEvent[]
  featureEvents: FeatureEvent[]
  /** cascade family only: the tumble sequence for UI animation */
  cascadeSteps?: CascadeStep[]
  trace: SpinTrace
}
