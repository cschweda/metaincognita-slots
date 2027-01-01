import { defineStore } from 'pinia'
import { cryptoSeed, feedProgressive, freshBlackjackState, freshLockState, initMachineState, nextSpinCost, spin, validateMachineDef } from '~/engine'
import type { BlackjackReelMachineDef, LockReelMachineDef, MachineDef, MachineSessionState, RandomFn, SpinOutcome } from '~/engine'
import { spinPachislo } from '~/engine/pachislo'
// The parked interactive engines (blackjack-reel, lock-reel) are dynamic-
// imported inside their actions — reachable only in a restored legacy session,
// they must not ride the boot bundle. See ~/engine/parked.
import { ALL_MACHINES } from '~/machines'
import { demoSpin, findBonus } from '~/utils/bonusDemo'
import { liveRand } from '~/utils/liveRand'
import { isFreePlay } from '~/utils/freePlay'
import { asFiniteNumber, asNonNegativeInt, sanitizeMachineState } from '~/engine/restore'
import { describeOutcome } from '~/utils/outcomeText'
import { bookNight, CHEAPEST_CENTS, freshNight, midBonus, NIGHT_MINUTES, PURSE_CENTS, readNight } from '~/utils/nightOut'
import type { Night } from '~/utils/nightOut'
import { saveRefused } from '~/utils/storageRoom'
import type { Goal } from '~/utils/nightGoal'

export const STORAGE_KEY = 'slots-simulator-session'
/** A night out is saved on its own, so nothing that happens to it can touch the usual session. */
export const NIGHT_KEY = 'slots-night-session'
/** Until v0.33 the usual session was moved here for the night. Only read, to put it back. */
export const DAY_KEY = 'slots-day-session'
const STORAGE_VERSION = 1
export const HISTORY_LIMIT = 1000
const SPARKLINE_EVERY = 10
const SPARKLINE_LIMIT = 120

export interface SpinRecord {
  id: number
  machineId: string
  gameKind: string
  coins: number
  coinsInCents: number
  payoutCents: number
  entryIds: string[]
  t: number
}

interface SessionStats {
  spins: number
  totalInCents: number
  totalOutCents: number
  netPeakCents: number
  maxDrawdownCents: number
}

interface MachineTotals {
  inCents: number
  outCents: number
  cycles: number
  /** session RTP samples (every SPARKLINE_EVERY cycles, last SPARKLINE_LIMIT) */
  samples: number[]
}

/** A bonus being shown, on a machine of its own. None of it is yours, and none of it is saved. */
export interface BonusDemo {
  state: MachineSessionState
  /** spins it took to start the bonus, what they cost, and what came back before it */
  spins: number
  spentCents: number
  backCents: number
  /** what the spin that started it, and the bonus itself, have paid so far */
  bonusCents: number
  done: boolean
  /** what your own machine was showing */
  kept: SpinOutcome | null
}

interface SlotsSettings {
  xray: boolean
  betsByMachine: Record<string, number>
}

// Resolve every machine (floor + parked) so a parked game can still be loaded.
const MACHINES = new Map<string, MachineDef>(ALL_MACHINES.map(def => [def.id, def]))

function emptyStats(): SessionStats {
  return { spins: 0, totalInCents: 0, totalOutCents: 0, netPeakCents: 0, maxDrawdownCents: 0 }
}

function defaultSettings(): SlotsSettings {
  return {
    xray: false,
    betsByMachine: Object.fromEntries(ALL_MACHINES.map(def =>
      // blackjack-reel and lock-reel are small-bet, big-payout cabinets: default
      // to a 1-coin pull (the demo's stance), not the machine's max.
      [def.id, def.family === 'blackjack-reel' || def.family === 'lock-reel' ? 1 : def.maxCoins]))
  }
}

/** The only gameKind values the engine emits — anything else loads as 'base'. */
const GAME_KINDS = new Set(['base', 'normal', 'free-spin', 'respin', 'jac', 'interlude', 'deal', 'wheel'])

/** The demonstration's own draws: your next spin is never spent on it. */
let demoRand: RandomFn = liveRand

/** The usual session during a night, only when the browser refused to save it. */
let dayInMemory: string | null = null

/** A night begun on v0.33 or earlier sits where the usual session belongs. Put both where they go now. */
function untangle(): void {
  const day = localStorage.getItem(DAY_KEY)
  if (day === null) return
  const main = localStorage.getItem(STORAGE_KEY)
  // making room first; if the night doesn't fit it is the one to lose, never the usual money
  localStorage.removeItem(DAY_KEY)
  localStorage.setItem(STORAGE_KEY, day)
  if (main === null) return
  const night = (JSON.parse(main) as { night?: unknown } | null)?.night
  if (night !== null && night !== undefined) localStorage.setItem(NIGHT_KEY, main)
}

export const useSlotsStore = defineStore('slots', {
  state: () => ({
    phase: 'floor' as 'floor' | 'playing',
    bankrollCents: 0,
    // The bankroll dialed on the floor's setup card but not yet committed. The
    // floor shows every machine to a visitor with no session, so walking into a
    // betting cabinet opens the session at THIS amount (see enterMachine).
    // Transient: never persisted — an open session has a real bankroll instead.
    pendingBankrollCents: 100_000,
    currentMachineId: null as string | null,
    machineStates: {} as Record<string, MachineSessionState>,
    history: [] as SpinRecord[],
    nextRecordId: 1,
    stats: emptyStats(),
    perMachine: {} as Record<string, MachineTotals>,
    settings: defaultSettings(),
    spinning: false,
    // Payout already booked into bankrollCents for a spin whose reels are still
    // turning. Transient (never persisted): revealDone clears it. Balance
    // DISPLAYS subtract it, so the meter drops by the bet at the press and only
    // climbs when the win lands — as on a real cabinet, and without spoiling.
    unrevealedPayoutCents: 0,
    lastOutcome: null as SpinOutcome | null,
    liveAnnouncement: '',
    // A saved session existed but its storage version didn't match — it was
    // left alone (not loaded); the floor shows a one-time explanation.
    // Transient: never persisted, cleared by dismiss or any $reset.
    storageNotice: false,
    /** On the way home from a night: no more spins. Transient. */
    leaving: false,
    /** "See the bonus" under way. Transient. */
    demo: null as BonusDemo | null,
    /** A night out: its own $200, clock and records. Null on an ordinary day. */
    night: null as Night | null
  }),

  getters: {
    currentDef(state): MachineDef | null {
      return state.currentMachineId === null ? null : MACHINES.get(state.currentMachineId) ?? null
    },
    currentState(state): MachineSessionState | null {
      if (state.demo !== null) return state.demo.state
      return state.currentMachineId === null ? null : state.machineStates[state.currentMachineId] ?? null
    },
    currentBet(state): number {
      const def = state.currentMachineId === null ? null : MACHINES.get(state.currentMachineId)
      if (!def) return 0
      if (state.demo !== null) return def.maxCoins
      return state.settings.betsByMachine[def.id] ?? def.maxCoins
    },
    creditBalance(state): number {
      const def = state.currentMachineId === null ? null : MACHINES.get(state.currentMachineId)
      if (!def) return 0
      return Math.floor(state.bankrollCents / def.denominationCents)
    },
    /** Bankroll as the glass may show it: the in-flight spin's win held back. */
    shownBankrollCents(state): number {
      return state.bankrollCents - state.unrevealedPayoutCents
    },
    /** creditBalance with the in-flight spin's win held back until it lands. */
    shownCreditBalance(state): number {
      const def = state.currentMachineId === null ? null : MACHINES.get(state.currentMachineId)
      if (!def) return 0
      return Math.floor((state.bankrollCents - state.unrevealedPayoutCents) / def.denominationCents)
    },
    /** You have your goal, and the reels have shown it. */
    goalMade(state): boolean {
      const goal = state.night?.goalCents ?? null
      return goal !== null && !state.spinning && state.bankrollCents >= goal
    },
    /** Midnight, or not enough money left for any machine in the place. */
    nightOver(state): boolean {
      return state.night !== null && (state.night.minutes >= NIGHT_MINUTES || state.bankrollCents < CHEAPEST_CENTS)
    },
    /** The night is over, and there's no bonus here still to be played out. */
    nightClosed(state): boolean {
      if (!this.nightOver) return false
      const def = state.currentMachineId === null ? undefined : MACHINES.get(state.currentMachineId)
      const at = state.currentMachineId === null ? undefined : state.machineStates[state.currentMachineId]
      return def === undefined || at === undefined || !midBonus(def, at, state.settings.betsByMachine[def.id] ?? def.maxCoins)
    }
  },

  actions: {
    startSession(bankrollCents: number) {
      this.$reset()
      this.bankrollCents = Math.max(0, Math.floor(bankrollCents))
      this.phase = 'playing'
      this.saveToLocalStorage()
    },

    resetSession() {
      this.$reset()
      try {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem(NIGHT_KEY)
        localStorage.removeItem(DAY_KEY)
      } catch { /* storage unavailable */ }
      dayInMemory = null
    },

    /** Leave the usual session where it is saved, and walk in with $200. */
    startNight(goalCents: Goal | null = null) {
      if (this.night !== null || this.spinning) return
      if (this.phase === 'playing') {
        const saved = this.saveToLocalStorage()
        dayInMemory = saved ? null : JSON.stringify(this.saveData())
      }
      if (this.loadNight()) return // already out, in another tab: join it
      const dialed = this.pendingBankrollCents
      this.$reset()
      this.pendingBankrollCents = dialed
      this.bankrollCents = PURSE_CENTS
      this.phase = 'playing'
      this.night = freshNight(goalCents)
      this.saveToLocalStorage()
    },

    /** Go home: the night's money and records go, and the usual session comes back. */
    endNight() {
      if (this.night === null) return
      try {
        localStorage.removeItem(NIGHT_KEY)
      } catch { /* storage unavailable */ }
      this.toUsualSession()
    },

    /** The usual session as it is saved now: another tab may have played it, or cleared it. */
    toUsualSession() {
      const dialed = this.pendingBankrollCents
      this.$reset()
      this.pendingBankrollCents = dialed
      if (dayInMemory !== null) this.applySave(dayInMemory)
      else this.loadFromLocalStorage()
      dayInMemory = null
    },

    /**
     * Walk up to a machine from the floor. The floor lists every machine to a
     * visitor who has no session yet, so a cold click must not dead-end at the
     * game page's session guard: a betting cabinet opens the session here, at
     * the bankroll dialed on the setup card. Free play needs no session — it
     * never touches the bankroll — so it walks up with the floor left cold.
     *
     * An already-open session is never restarted: wandering between cabinets
     * mid-session must not reset a player's bankroll (startSession $resets).
     */
    enterMachine(id: string) {
      const def = MACHINES.get(id)
      if (def === undefined) throw new Error(`unknown machine "${id}"`)
      if (this.phase !== 'playing' && !isFreePlay(def)) this.startSession(this.pendingBankrollCents)
      this.selectMachine(id)
    },

    selectMachine(id: string) {
      const def = MACHINES.get(id)
      if (def === undefined) throw new Error(`unknown machine "${id}"`)
      this.endDemo()
      if (this.machineStates[id] === undefined) {
        validateMachineDef(def)
        this.machineStates[id] = initMachineState(def)
      }
      if (this.perMachine[id] === undefined) {
        this.perMachine[id] = { inCents: 0, outCents: 0, cycles: 0, samples: [] }
      }
      this.currentMachineId = id
      this.lastOutcome = null
      this.saveToLocalStorage()
    },

    /** Show this machine's bonus, without touching your money, your records or your place on it. */
    startDemo(seed: number = cryptoSeed()) {
      const def = this.currentDef
      const own = this.currentState
      if (def === null || own === null || this.demo !== null || this.spinning || this.leaving || this.phase !== 'playing') return
      if (midBonus(def, own, this.currentBet)) return // yours is waiting
      const found = findBonus(def, seed)
      if (found === null) return
      const { rand, ...counts } = found
      demoRand = rand
      this.demo = { ...counts, bonusCents: 0, done: false, kept: this.lastOutcome }
      this.lastOutcome = null
    },

    endDemo() {
      if (this.demo === null) return
      this.lastOutcome = this.demo.kept
      this.demo = null
      this.revealDone()
    },

    leaveMachine() {
      this.endDemo()
      this.currentMachineId = null
      this.lastOutcome = null
      this.saveToLocalStorage()
    },

    setBet(coins: number) {
      const def = this.currentDef
      if (def === null || this.spinning || this.demo !== null) return
      // an armed wheel was earned AT a bet — no re-betting until it resolves
      if (this.currentState?.wheel?.pending === true) return
      const clamped = def.family === 'video' && def.fixedBet
        ? def.maxCoins
        : def.family === 'pachislo'
          ? def.maxCoins
          : Math.min(Math.max(Math.floor(coins), 1), def.maxCoins)
      this.settings.betsByMachine[def.id] = clamped
      this.saveToLocalStorage()
    },

    setXray(on: boolean) {
      this.settings.xray = on
      this.saveToLocalStorage()
    },

    saveData() {
      return {
        v: STORAGE_VERSION,
        bankrollCents: this.bankrollCents,
        currentMachineId: this.currentMachineId,
        machineStates: this.machineStates,
        history: this.history,
        stats: this.stats,
        perMachine: this.perMachine,
        settings: this.settings,
        phase: this.phase,
        nextRecordId: this.nextRecordId,
        night: this.night
      }
    },

    /** False when the browser refused, and the game plays on unsaved. */
    saveToLocalStorage(): boolean {
      try {
        localStorage.setItem(this.night === null ? STORAGE_KEY : NIGHT_KEY, JSON.stringify(this.saveData()))
        return true
      } catch (e) {
        saveRefused(e)
        return false
      }
    },

    /** The night under way, if there is one. */
    loadNight(): boolean {
      try {
        untangle()
        const raw = localStorage.getItem(NIGHT_KEY)
        if (raw === null || readNight((JSON.parse(raw) as { night?: unknown } | null)?.night) === null) return false
        return this.applySave(raw)
      } catch {
        return false
      }
    },

    loadFromLocalStorage(): boolean {
      if (this.loadNight()) return true
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw !== null && this.applySave(raw)
      } catch {
        return false
      }
    },

    applySave(raw: string): boolean {
      this.endDemo()
      try {
        const data = JSON.parse(raw) as Record<string, unknown>
        if (data === null || typeof data !== 'object') return false
        if (data.v !== STORAGE_VERSION) {
          // A save exists but from a different storage version. v1 is the only
          // shape ever shipped, so there is nothing to migrate yet — flag it so
          // the floor can tell the player instead of silently starting fresh.
          // (When v2 lands, migrate here instead of flagging.)
          this.storageNotice = true
          return false
        }

        this.bankrollCents = Math.max(0, Math.floor(asFiniteNumber(data.bankrollCents, 0)))
        this.phase = data.phase === 'playing' ? 'playing' : 'floor'

        const states: Record<string, MachineSessionState> = {}
        const rawStates = (data.machineStates ?? {}) as Record<string, unknown>
        for (const [id, candidate] of Object.entries(rawStates)) {
          // defense-in-depth: never let a hostile key (__proto__/constructor/
          // prototype) index an object, though the MACHINES whitelist below
          // already excludes it and `states` is a fresh literal
          if (id === '__proto__' || id === 'constructor' || id === 'prototype') continue
          const def = MACHINES.get(id)
          if (def !== undefined) states[id] = sanitizeMachineState(def, candidate)
        }
        this.machineStates = states

        const wantId = typeof data.currentMachineId === 'string' ? data.currentMachineId : null
        this.currentMachineId = wantId !== null && MACHINES.has(wantId) ? wantId : null
        if (this.currentMachineId !== null && this.machineStates[this.currentMachineId] === undefined) {
          this.machineStates[this.currentMachineId] = initMachineState(MACHINES.get(this.currentMachineId)!)
        }

        this.history = Array.isArray(data.history)
          ? (data.history as unknown[]).flatMap((entry): SpinRecord[] => {
              if (entry === null || typeof entry !== 'object') return []
              const e = entry as Record<string, unknown>
              if (typeof e.machineId !== 'string' || !MACHINES.has(e.machineId)) return []
              return [{
                id: asNonNegativeInt(e.id, 0),
                machineId: e.machineId,
                gameKind: typeof e.gameKind === 'string' && GAME_KINDS.has(e.gameKind) ? e.gameKind : 'base',
                coins: asNonNegativeInt(e.coins, 1),
                coinsInCents: asNonNegativeInt(e.coinsInCents, 0),
                payoutCents: asNonNegativeInt(e.payoutCents, 0),
                entryIds: Array.isArray(e.entryIds) ? (e.entryIds as unknown[]).filter(x => typeof x === 'string') as string[] : [],
                t: asNonNegativeInt(e.t, 0)
              }]
            }).slice(-HISTORY_LIMIT)
          : []

        // Keep new ids past every restored one so a corrupt/missing counter
        // can't mint a SpinRecord id that collides with restored history.
        const maxHistoryId = this.history.reduce((m, r) => Math.max(m, r.id), 0)
        this.nextRecordId = Math.max(asNonNegativeInt(data.nextRecordId, 1), maxHistoryId + 1, 1)

        const rawStats = (data.stats ?? {}) as Record<string, unknown>
        this.stats = {
          spins: asNonNegativeInt(rawStats.spins, 0),
          totalInCents: asNonNegativeInt(rawStats.totalInCents, 0),
          totalOutCents: asNonNegativeInt(rawStats.totalOutCents, 0),
          netPeakCents: Math.max(0, asFiniteNumber(rawStats.netPeakCents, 0)),
          maxDrawdownCents: asNonNegativeInt(rawStats.maxDrawdownCents, 0)
        }

        const totals: Record<string, MachineTotals> = {}
        const rawTotals = (data.perMachine ?? {}) as Record<string, unknown>
        for (const [id, t] of Object.entries(rawTotals)) {
          if (id === '__proto__' || id === 'constructor' || id === 'prototype') continue
          if (!MACHINES.has(id) || t === null || typeof t !== 'object') continue
          const tt = t as Record<string, unknown>
          totals[id] = {
            inCents: asNonNegativeInt(tt.inCents, 0),
            outCents: asNonNegativeInt(tt.outCents, 0),
            cycles: asNonNegativeInt(tt.cycles, 0),
            samples: Array.isArray(tt.samples)
              ? (tt.samples as unknown[]).filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).slice(-SPARKLINE_LIMIT)
              : []
          }
        }
        this.perMachine = totals

        const rawSettings = (data.settings ?? {}) as Record<string, unknown>
        const bets = defaultSettings().betsByMachine
        const rawBets = (rawSettings.betsByMachine ?? {}) as Record<string, unknown>
        for (const def of ALL_MACHINES) {
          if (def.family === 'pachislo' || (def.family === 'video' && def.fixedBet)) continue
          const candidate = rawBets[def.id]
          if (Number.isInteger(candidate) && (candidate as number) >= 1 && (candidate as number) <= def.maxCoins) {
            bets[def.id] = candidate as number
          }
        }
        this.settings = { xray: false, betsByMachine: bets } // X-ray starts off on every visit
        this.night = readNight(data.night)
        return true
      } catch {
        return false
      }
    },

    resume(): boolean {
      return this.loadFromLocalStorage()
    },

    spinOnce(presses?: readonly [number, number, number]) {
      const def = this.currentDef
      const state = this.currentState
      if (def === null || state === null || this.phase !== 'playing' || this.spinning || this.leaving) return

      if (this.demo !== null) {
        if (this.demo.done) return
        this.spinning = true
        const shown = demoSpin(def, state, demoRand)
        this.demo.bonusCents += Math.round(shown.totalPayout * def.denominationCents)
        this.demo.done = nextSpinCost(def, state, def.maxCoins) > 0
        this.lastOutcome = shown
        this.liveAnnouncement = `Demonstration. ${describeOutcome(def, shown, null)}`
        return
      }

      // blackjack-reel and lock-reel are interactive — they use their own
      // deal/stop/cashOut (bj) or lockDeal/lockStop (lock-reel) actions, not spinOnce.
      // cascade (Temple of Gold) is FREE PLAY — it runs the engine via useCascade
      // and never debits the bankroll, so it never goes through spinOnce either.
      if (def.family === 'blackjack-reel' || def.family === 'lock-reel' || def.family === 'cascade') return

      if (presses !== undefined) {
        for (const q of presses) {
          if (!Number.isInteger(q) || q < 0 || q > 20) {
            this.liveAnnouncement = 'Press timing glitch — try again.'
            return
          }
        }
      }

      if (this.nightClosed) {
        this.liveAnnouncement = this.night!.minutes >= NIGHT_MINUTES ? 'It\'s midnight. Time to go home.' : 'That\'s all your money. Time to go home.'
        return
      }

      const coins = this.currentBet
      const costCoins = nextSpinCost(def, state, coins)
      const costCents = costCoins * def.denominationCents
      if (costCents > this.bankrollCents) {
        const inBonus = state.pachislo !== null && state.pachislo.bonus !== null
        this.liveAnnouncement = inBonus
          ? 'Not enough money to play out this bonus. Try a machine with a smaller bet, or start over.'
          : 'Not enough money for this bet. Try a smaller bet or another machine, or start over.'
        return
      }

      this.spinning = true

      feedProgressive(def, state.progressive, 'before', coins)

      const out = def.family === 'pachislo'
        ? spinPachislo(def, state, coins, liveRand, presses)
        : spin(def, state, coins, liveRand)

      feedProgressive(def, state.progressive, 'after', out.coinsIn)

      if (out.coinsIn !== costCoins) {
        throw new Error(`${def.id}: nextSpinCost predicted ${costCoins} but spin charged ${out.coinsIn}`)
      }

      this.bookOutcome(def, out)
      this.lastOutcome = out
      this.liveAnnouncement = describeOutcome(def, out, this.bankrollCents)
      this.saveToLocalStorage()
    },

    revealDone() {
      this.spinning = false
      this.unrevealedPayoutCents = 0
    },

    /**
     * Shared bookkeeping for a resolved SpinOutcome: apply credits, push a
     * history record, update session + per-machine stats, and persist.
     * Used by spinOnce AND the blackjack-reel interactive actions so the
     * accounting is exactly identical across all families.
     */
    bookOutcome(def: MachineDef, out: SpinOutcome): void {
      const inCents = Math.round(out.coinsIn * def.denominationCents)
      const outCents = Math.round(out.totalPayout * def.denominationCents)
      this.bankrollCents += outCents - inCents
      if (this.night !== null) bookNight(this.night, def, out, this.currentBet, this.currentState?.pachislo?.oddsLevel)
      if (this.spinning) this.unrevealedPayoutCents += outCents

      this.history.push({
        id: this.nextRecordId++,
        machineId: def.id,
        gameKind: out.gameKind,
        coins: out.coins,
        coinsInCents: inCents,
        payoutCents: outCents,
        entryIds: out.wins.map(w => w.entryId),
        t: Date.now()
      })
      if (this.history.length > HISTORY_LIMIT) this.history.splice(0, this.history.length - HISTORY_LIMIT)

      this.stats.totalInCents += inCents
      this.stats.totalOutCents += outCents
      const net = this.stats.totalOutCents - this.stats.totalInCents
      if (net > this.stats.netPeakCents) this.stats.netPeakCents = net
      const drawdown = this.stats.netPeakCents - net
      if (drawdown > this.stats.maxDrawdownCents) this.stats.maxDrawdownCents = drawdown

      const totals = this.perMachine[def.id] ?? (this.perMachine[def.id] = { inCents: 0, outCents: 0, cycles: 0, samples: [] })
      totals.inCents += inCents
      totals.outCents += outCents
      if (out.gameKind === 'base' || out.gameKind === 'normal') {
        this.stats.spins += 1
        totals.cycles += 1
        if (totals.cycles % SPARKLINE_EVERY === 0 && totals.inCents > 0) {
          totals.samples.push(totals.outCents / totals.inCents)
          if (totals.samples.length > SPARKLINE_LIMIT) totals.samples.splice(0, totals.samples.length - SPARKLINE_LIMIT)
        }
      }
    },

    // ── Flameout 21 interactive actions ───────────────────────────────────

    /**
     * Deal two cards for the current blackjack-reel machine. Only fires when:
     *   - current machine is blackjack-reel
     *   - phase is 'idle' or 'resolved' (ready for a new hand)
     *   - bankroll covers the ante (= currentBet coins)
     *
     * Charges the ante up-front via bookOutcome (coinsIn = currentBet, payout = 0),
     * updates wagered stats, saves, and sets the spinning gate.
     */
    async deal(): Promise<void> {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'blackjack-reel'
        || state.blackjackReel === null
      ) return

      const bj = state.blackjackReel
      if (bj.phase !== 'idle' && bj.phase !== 'resolved') return

      const coins = this.currentBet
      const costCents = coins * def.denominationCents
      if (costCents > this.bankrollCents) {
        this.liveAnnouncement = 'Not enough money for this bet. Try a smaller bet or another machine, or start over.'
        return
      }

      this.spinning = true
      const { dealReels } = await import('~/engine/parked')
      const out = dealReels(def as BlackjackReelMachineDef, state, coins, liveRand)

      // Charge the ante now (payout = 0); the hand result is booked later at resolve.
      // bookOutcome debits coinsIn and credits totalPayout, here: debit coins, credit 0.
      this.bookOutcome(def, out)
      this.lastOutcome = out
      this.saveToLocalStorage()
    },

    /**
     * Stop the next reel for the current in-progress hand. Only fires when
     * phase === 'spinning'. Free (coinsIn = 0). If the stop resolves the hand
     * (a CRASH, or topping out after the fifth reel) the payout is booked
     * immediately; a surviving climb stays spinning with no record.
     */
    async stop(): Promise<void> {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'blackjack-reel'
        || state.blackjackReel === null
        || state.blackjackReel.phase !== 'spinning'
      ) return

      this.spinning = true
      const { stopReel } = await import('~/engine/parked')
      const out = stopReel(def as BlackjackReelMachineDef, state, liveRand)
      this.lastOutcome = out

      // stopReel may mutate bj.phase to 'resolved' (crash or topped out)
      const bjPhase: string = state.blackjackReel!.phase
      if (bjPhase === 'resolved') {
        // Hand ended (crash or topped out): book the payout now.
        this.bookOutcome(def, out)
        this.liveAnnouncement = describeOutcome(def, out, this.bankrollCents)
      }
      this.saveToLocalStorage()
    },

    /**
     * Cash out: bank bet × multiplier at the current climb. Only fires when
     * phase === 'spinning' and the first card has landed (idx >= 1). Free
     * (coinsIn = 0). Books the payout.
     */
    async cashOut(): Promise<void> {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'blackjack-reel'
        || state.blackjackReel === null
        || state.blackjackReel.phase !== 'spinning'
        || state.blackjackReel.idx < 1
      ) return

      this.spinning = true
      const { cashOut: bjCashOut } = await import('~/engine/parked')
      const out = bjCashOut(def as BlackjackReelMachineDef, state)
      this.bookOutcome(def, out)
      this.lastOutcome = out
      this.liveAnnouncement = describeOutcome(def, out, this.bankrollCents)
      this.saveToLocalStorage()
    },

    /**
     * Return a resolved Flameout 21 hand to idle (the attract spin), ready for
     * a fresh deal — powers the result card's "Play Again". No charge: the next
     * STOP deals and charges the ante (matches the demo's reset()).
     */
    resetHand(): void {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'blackjack-reel'
        || state.blackjackReel === null
        || state.blackjackReel.phase !== 'resolved'
      ) return
      state.blackjackReel = freshBlackjackState()
      this.saveToLocalStorage()
    },

    // ── Stop & Lock 777 (lock-reel) interactive actions ───────────────────
    //
    // One round = lockDeal (charge the ante once) → five lockStop calls to lock
    // the reels left-to-right → on the fifth stop, either the collect is booked
    // or the 777 bonus opens. In the bonus, each lockStop steps one respin until
    // the feature resolves and the full collect is booked. lockReset returns a
    // resolved round to idle for "play again" (the next lockDeal re-charges).
    //
    // A single lockStop drives BOTH the base stops and the bonus respins: to the
    // player it is one STOP button, and the engine dispatches stopReel vs
    // bonusStop by phase. Gated exactly like the blackjack-reel actions (no
    // double-charge, the spinning/reveal lock, act only in the right phase).

    /**
     * Begin a Stop & Lock 777 round: charge the ante up-front (coinsIn =
     * currentBet, payout = 0) via bookOutcome, start the reels spinning. Only
     * fires when the current machine is lock-reel, phase is 'idle'/'resolved',
     * the gate is down, and the bankroll covers the ante.
     */
    async lockDeal(): Promise<void> {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'lock-reel'
        || state.lockReel === null
      ) return

      const lr = state.lockReel
      if (lr.phase !== 'idle' && lr.phase !== 'resolved') return

      const coins = this.currentBet
      const costCents = coins * def.denominationCents
      if (costCents > this.bankrollCents) {
        this.liveAnnouncement = 'Not enough money for this bet. Try a smaller bet or another machine, or start over.'
        return
      }

      this.spinning = true
      const { dealStart: lockDealStart } = await import('~/engine/parked')
      const out = lockDealStart(def as LockReelMachineDef, state, coins, liveRand)
      // Charge the ante now (payout = 0); the collect is booked later at resolve.
      this.bookOutcome(def, out)
      this.lastOutcome = out
      this.saveToLocalStorage()
    },

    /**
     * Step the round one stop: in 'spinning' lock the next reel (the fifth stop
     * resolves → collect or bonus); in 'bonus' play one respin (auto-ending the
     * feature when it resolves). Free (coinsIn = 0). The collect is booked only
     * on the call that lands the round in 'resolved'. No-op outside those phases.
     */
    async lockStop(): Promise<void> {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'lock-reel'
        || state.lockReel === null
      ) return

      const phase = state.lockReel.phase
      if (phase !== 'spinning' && phase !== 'bonus') return

      this.spinning = true
      const { lockStopReel, bonusStop: lockBonusStop } = await import('~/engine/parked')
      const out = phase === 'spinning'
        ? lockStopReel(def as LockReelMachineDef, state, liveRand)
        : lockBonusStop(def as LockReelMachineDef, state, liveRand)
      this.lastOutcome = out

      // stopReel/bonusStop may move the round to 'resolved' (collect ready);
      // 'spinning'/'bonus' continue with no record. A bonus TRIGGER (phase moved
      // spinning → bonus on the fifth stop) pays nothing yet, so it is not booked.
      if (state.lockReel!.phase === 'resolved') {
        this.bookOutcome(def, out)
        this.liveAnnouncement = describeOutcome(def, out, this.bankrollCents)
      }
      this.saveToLocalStorage()
    },

    /**
     * Return a resolved Stop & Lock 777 round to idle (the attract spin), ready
     * for a fresh lockDeal — powers the result card's "Play Again". No charge:
     * the next lockDeal deals and charges the ante.
     */
    lockReset(): void {
      const def = this.currentDef
      const state = this.currentState
      if (
        def === null || state === null
        || this.phase !== 'playing' || this.spinning
        || def.family !== 'lock-reel'
        || state.lockReel === null
        || state.lockReel.phase !== 'resolved'
      ) return
      state.lockReel = freshLockState(def as LockReelMachineDef)
      this.saveToLocalStorage()
    },

    setOddsLevel(level: number) {
      const def = this.currentDef
      const state = this.currentState
      if (def === null || state === null || def.family !== 'pachislo' || state.pachislo === null) return
      if (this.spinning || state.pachislo.bonus !== null) {
        throw new Error('operator key works only while the machine is idle')
      }
      if (!Number.isInteger(level) || level < 1 || level > def.oddsLevels.length) {
        throw new Error(`oddsLevel ${level} out of range 1..${def.oddsLevels.length}`)
      }
      state.pachislo.oddsLevel = level
      this.saveToLocalStorage()
    },

    /**
     * True only when the save holds an OPEN session (phase 'playing') — the
     * thing "Resume saved session" promises. A free-play visit or a cold deep
     * link also writes a save, but with nothing to resume.
     */
    hasResumableSession(): boolean {
      try {
        const raw = localStorage.getItem(NIGHT_KEY) ?? localStorage.getItem(STORAGE_KEY)
        if (raw === null) return false
        const data = JSON.parse(raw) as { v?: unknown, phase?: unknown } | null
        return data !== null && typeof data === 'object'
          && data.v === STORAGE_VERSION && data.phase === 'playing'
      } catch {
        return false
      }
    },

    /** True when valid-looking session data exists, WITHOUT loading it. */
    peekSavedSession(): boolean {
      try {
        const raw = localStorage.getItem(NIGHT_KEY) ?? localStorage.getItem(STORAGE_KEY)
        if (raw === null) return false
        const data = JSON.parse(raw) as { v?: unknown } | null
        const ok = data !== null && typeof data === 'object' && data.v === STORAGE_VERSION
        // This peek is the boot-time gate (index/game onMounted): when a save
        // exists but the version is wrong, load will never run — flag it here.
        if (!ok && data !== null && typeof data === 'object') this.storageNotice = true
        return ok
      } catch {
        return false
      }
    },

    dismissStorageNotice() {
      this.storageNotice = false
    }
  }
})
