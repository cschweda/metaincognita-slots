// app/utils/labConfig.ts
// The count room's sentence, remembered between visits so a run can be repeated or nudged
// without setting it all up again. Anything unreadable falls back to the defaults.
import type { MachineDef } from '~/engine'
import { FLOOR } from '~/machines'
import { requiredBet } from '~/utils/floorIntel'

export interface LabConfig {
  machineId: string
  bankrollDollars: number
  bet: number
  spinCap: number
  sessions: number
  /** a second machine to run on the same bankroll, or '' for none */
  compareId: string
  compareBet: number
}

const KEY = 'slots-sim-lab-settings'

// Bounds keep a typo from allocating gigabytes in the worker.
export const MAX_SPIN_CAP = 1_000_000
export const MAX_SESSIONS = 1_000_000

/** The bet a machine starts on: the one it insists on, or its biggest. */
export function headlineBet(def: MachineDef): number {
  return requiredBet(def) ?? def.maxCoins
}

export function defaultLabConfig(): LabConfig {
  const def = FLOOR[0]!
  return { machineId: def.id, bankrollDollars: 50, bet: headlineBet(def), spinCap: 500, sessions: 1000, compareId: '', compareBet: 1 }
}

export function clampInt(raw: unknown, max: number): number {
  return Math.min(Math.max(1, typeof raw === 'number' && Number.isFinite(raw) ? Math.floor(raw) : 1), max)
}

/** A number the form could have produced, or the default in its place. */
function whole(raw: unknown, max: number, fallback: number): number {
  return typeof raw === 'number' && raw >= 1 ? clampInt(raw, max) : fallback
}

export function loadLabConfig(): LabConfig {
  const base = defaultLabConfig()
  if (typeof window === 'undefined') return base
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<LabConfig> | null
    const def = FLOOR.find(m => m.id === saved?.machineId)
    if (!saved || !def) return base
    const rival = FLOOR.find(m => m.id === saved.compareId && m.id !== def.id)
    const dollars = saved.bankrollDollars
    return {
      machineId: def.id,
      bankrollDollars: typeof dollars === 'number' && Number.isFinite(dollars) && dollars > 0 ? dollars : base.bankrollDollars,
      bet: requiredBet(def) ?? whole(saved.bet, def.maxCoins, def.maxCoins),
      spinCap: whole(saved.spinCap, MAX_SPIN_CAP, base.spinCap),
      sessions: whole(saved.sessions, MAX_SESSIONS, base.sessions),
      compareId: rival?.id ?? '',
      compareBet: rival === undefined ? 1 : requiredBet(rival) ?? whole(saved.compareBet, rival.maxCoins, rival.maxCoins)
    }
  } catch {
    return base
  }
}

export function saveLabConfig(config: LabConfig): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(config))
  } catch {
    // private browsing or full storage: the form still works, it just forgets
  }
}
