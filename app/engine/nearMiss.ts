import type { MachineDef, SpinOutcome, StepperMachineDef, SymbolId, WheelMachineDef } from './types'

/**
 * Presentational near-miss analysis, derived from the outcome AFTER the fact.
 * Pure and read-only: the engine never biases stops toward near-misses. On
 * weighted reels, how often the top symbol stops one row off the line depends
 * on which neighbours the weights favour, and that can be more OR less often
 * than plain chance (utils/teaseRate.ts measures it), so no callout says a
 * machine was built to tease.
 */

export type NearMissKind
  = 'weighted-tease' | 'two-of-three' | 'uniform-truth'
    | 'one-scatter-short' | 'one-orb-short' | 'one-row-off' | 'pot-coins-quiet' | 'flag-stocked'
    | 'giant-missed' | 'one-hammer-short' | 'one-die-short'

export interface NearMissCallout {
  kind: NearMissKind
  message: string
  /** reel indices the callout points at (UI highlights) */
  reels?: number[]
}

export function topStepperSymbol(def: StepperMachineDef | WheelMachineDef): { symbol: SymbolId, label: string } | null {
  let best: { symbol: SymbolId, pay: number } | null = null
  for (const e of def.paytable) {
    if (e.kind === 'allWild' && def.wildSymbol !== null) {
      if (best === null || e.pay > best.pay) best = { symbol: def.wildSymbol, pay: e.pay }
    } else if (e.kind === 'allSame') {
      if (best === null || e.pay > best.pay) best = { symbol: e.symbol, pay: e.pay }
    }
  }
  return best === null ? null : { symbol: best.symbol, label: def.symbols[best.symbol]?.label ?? best.symbol }
}

function stepperCallouts(def: StepperMachineDef | WheelMachineDef, out: SpinOutcome): NearMissCallout[] {
  const top = topStepperSymbol(def)
  if (top === null) return []
  const topInvolved = out.wins.some(w => w.symbols.includes(top.symbol))
  if (topInvolved) return []
  const calls: NearMissCallout[] = []
  const teaseReels: number[] = []
  let onLine = 0
  out.grid.forEach((col, r) => {
    if (col[1] === top.symbol) onLine++
    else if (col[0] === top.symbol || col[2] === top.symbol) teaseReels.push(r)
  })
  if (teaseReels.length > 0) {
    const r = teaseReels[0]!
    const strip = def.physicalStrips[r]!
    const len = strip.length
    const size = def.virtualMaps[r]!.length
    const seen = strip.filter(s => s === top.symbol).length
    const real = def.virtualMaps[r]!.filter(idx => strip[idx] === top.symbol).length
    calls.push({
      kind: 'weighted-tease',
      reels: teaseReels,
      message: `${top.label} stopped one row off the payline on reel ${r + 1}. It fills ${seen} of ${len} stops `
        + `on the reel you see, but holds ${real} of ${size} chances in the draw that picks the stop. `
        + 'Landing close did not make it any likelier next time.'
    })
  }
  if (onLine === out.grid.length - 1) {
    calls.push({
      kind: 'two-of-three',
      message: `${onLine} of ${out.grid.length} ${top.label} symbols ON the payline. The odds of the `
        + 'last one were never what the reels made it feel like.'
    })
  }
  return calls
}

function ballyCallouts(def: MachineDef & { family: 'bally-em' }, out: SpinOutcome): NearMissCallout[] {
  const jackpotSymbol = def.paytable[0]?.symbol
  if (jackpotSymbol === undefined) return []
  const paysOnIt = new Set(def.paytable.filter(e => e.symbol === jackpotSymbol).map(e => e.id))
  if (out.wins.some(w => paysOnIt.has(w.entryId))) return [] // it just paid: it meant plenty
  const label = def.symbols[jackpotSymbol]?.label ?? jackpotSymbol
  // more reels show one by sheer luck, so a long row takes two to be worth a word
  const onLine = out.grid.filter(col => col[1] === jackpotSymbol).length
  if (onLine < (out.grid.length > 5 ? 2 : 1)) return []
  return [{
    kind: 'uniform-truth',
    message: `${label} ON the payline — and that is ALL it means. `
      + `These reels are uniform physical stops (every stop exactly 1/${def.stops}); nothing here is `
      + 'engineered to tease. Old-fashioned honesty.'
  }]
}

function videoCallouts(def: MachineDef & { family: 'video' }, out: SpinOutcome): NearMissCallout[] {
  if (out.gameKind === 'respin') return []
  const calls: NearMissCallout[] = []
  if (def.scatter !== null && def.scatter.triggerCount !== null) {
    let k = 0
    for (const col of out.grid) {
      if (col.includes(def.scatter.symbol)) k++
    }
    if (k === def.scatter.triggerCount - 1) {
      calls.push({
        kind: 'one-scatter-short',
        message: `${k} scatters — one short of the feature. Scatter placement is one per reel window by `
          + 'design; the PAR sheet shows the exact trigger odds.'
      })
    }
  }
  if (def.holdAndSpin !== null && out.gameKind === 'base') {
    let t = 0
    for (const col of out.grid) {
      for (const cell of col) {
        if (cell === def.holdAndSpin.orbSymbol) t++
      }
    }
    if (t === def.holdAndSpin.triggerCount - 1) {
      calls.push({
        kind: 'one-orb-short',
        message: `${t} orbs — one short of hold-and-spin. P(trigger) is on the PAR sheet; it did not `
          + 'get closer because this screen looked close.'
      })
    }
  }
  if (def.potBonus !== undefined && !out.featureEvents.some(e => e.type === 'pots-boiled')) {
    const pots = def.potBonus.pots
    const n = out.grid.flat().filter(s => pots.some(p => p.symbol === s)).length
    if (n >= 4) {
      calls.push({
        kind: 'pot-coins-quiet',
        message: `${n} pot coins and nothing boiled. Each coin had the same 1 in ${def.potBonus.boilDenom} chance. `
          + 'The pots keep no count: a pot that looks full is no closer to boiling than an empty one.'
      })
    }
  }
  const giant = out.featureEvents.find(e => e.type === 'giant-landed')
  if (giant?.type === 'giant-landed') {
    if (out.totalPayout === 0) {
      calls.push({
        kind: 'giant-missed',
        message: `A giant ${def.symbols[giant.symbol]?.label ?? giant.symbol} filled nine boxes and paid nothing, because reel 1 had no match. `
          + 'It looks like nine hits. It was one draw.'
      })
    }
    return calls
  }
  if (def.buildBonus !== undefined && out.gameKind === 'base') {
    const n = out.grid.flat().filter(s => s === def.buildBonus!.symbol).length
    if (n === def.buildBonus.triggerCount - 1) {
      calls.push({
        kind: 'one-hammer-short',
        message: `${n} hammers, one short of the building bonus. The next spin has the same odds as every other; the PAR sheet shows them.`
      })
    }
  }
  if (def.boardBonus !== undefined && out.gameKind === 'base') {
    const least = Math.min(...Object.keys(def.boardBonus.rolls).map(Number))
    const n = out.grid.flat().filter(s => s === def.boardBonus!.symbol).length
    if (n === least - 1) {
      calls.push({
        kind: 'one-die-short',
        message: `${n} dice, one short of the board. The next spin has the same odds as every other; the PAR sheet shows them.`
      })
    }
  }
  if (def.betMode.kind === 'lines') {
    for (const w of out.wins) {
      const m = /^line-(\d+)$/.exec(w.line)
      const entry = def.paytable.find(e => e.id === w.entryId)
      if (m === null || w.symbols.length === 0 || entry === undefined || entry.length !== 4) continue
      const pattern = def.betMode.lines[Number(m[1]) - 1]
      if (pattern === undefined) continue
      const row = pattern[4]!
      const sym = w.symbols[0]!
      const col = out.grid[4]!
      if ((row > 0 && col[row - 1] === sym) || (row < 2 && col[row + 1] === sym)) {
        calls.push({
          kind: 'one-row-off',
          reels: [4],
          message: `Four ${def.symbols[sym]?.label ?? sym} paid — and the fifth is sitting one row off the `
            + 'line on reel 5. Every stop on that reel was equally likely; it was never "almost".'
        })
        break
      }
    }
  }
  return calls
}

function pachisloCallouts(def: MachineDef & { family: 'pachislo' }, out: SpinOutcome): NearMissCallout[] {
  const stocked = out.featureEvents.find(e => e.type === 'flag-stocked')
  if (stocked === undefined || stocked.type !== 'flag-stocked') return []
  const slips = (out.trace.presses ?? []).map(p => p.slipUsed).join('/')
  return [{
    kind: 'flag-stocked',
    message: `${stocked.flag} is flagged and STOCKED — your timing kept it off the lines this game `
      + `(slips ${slips}). The machine keeps it for you, but only while you keep playing: walk away and it stays behind.`
  }]
}

export function nearMisses(def: MachineDef, out: SpinOutcome): NearMissCallout[] {
  switch (def.family) {
    case 'stepper':
      return stepperCallouts(def, out)
    case 'bally-em':
      return ballyCallouts(def, out)
    case 'video':
      return videoCallouts(def, out)
    case 'pachislo':
      return pachisloCallouts(def, out)
    case 'blackjack-reel':
      return []
    // lock-reel is PARKED — no callouts were built (the two-7s tease would be
    // the natural one if it ever returns to the floor)
    case 'lock-reel':
      return []
    // cascade surfaces its own near-miss in the cabinet's trick-exposer
    case 'cascade':
      return []
    // the wheel's base game IS a Telnaes stepper — same near-miss anatomy on
    // the line (the wedge geometry gets its own X-ray table)
    case 'wheel':
      return stepperCallouts(def, out)
    default: {
      const exhaustive: never = def
      throw new Error(`unhandled machine family: ${(exhaustive as MachineDef).family}`)
    }
  }
}
