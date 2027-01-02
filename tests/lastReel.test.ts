import { describe, expect, it } from 'vitest'
import { initMachineState, mulberry32, spin } from '../app/engine'
import type { MachineDef, SpinOutcome } from '../app/engine'
import { BIG_WIN, lastReelOdds } from '../app/engine/lastReel'
import { FLOOR } from '../app/machines'

const REELS = ['stepper', 'bally-em', 'video', 'wheel']
const machines = FLOOR.filter(d => REELS.includes(d.family))
const get = (id: string): MachineDef => FLOOR.find(d => d.id === id)!
/** A spin whose every draw we choose, as a share of its range. */
const rig = (def: MachineDef, raws: number[]): SpinOutcome => {
  let i = 0
  return spin(def, initMachineState(def), def.maxCoins, () => raws[i++] ?? 0.5)
}
const stopOf = (def: MachineDef, reel: number, symbol: string): number => {
  if (def.family !== 'stepper' && def.family !== 'wheel') throw new Error('stepper only')
  const map = def.virtualMaps[reel]!
  return (map.findIndex(p => def.physicalStrips[reel]![p] === symbol) + 0.5) / map.length
}

describe('whether the last reel still decides something big', () => {
  it('counts the real stops that would finish a jackpot', () => {
    const def = get('diamond-doubler')
    if (def.family !== 'stepper') throw new Error('diamond-doubler is a stepper')
    const top = Object.entries(def.symbols).find(([, s]) => s.wild !== undefined)?.[0] ?? def.physicalStrips[0]![0]!
    const two = [stopOf(def, 0, top), stopOf(def, 1, top)]
    const odds = lastReelOdds(def, rig(def, [...two, 0.5]))!
    expect(odds.of).toBe(def.virtualMaps[2]!.length)
    // checked the long way: play each stop and look at what it pays
    const pays = def.virtualMaps[2]!.map((_, v) => rig(def, [...two, (v + 0.5) / odds.of]).totalPayout)
    expect(odds.good).toBe(pays.filter(p => p >= BIG_WIN * def.maxCoins).length)
    expect(odds.good).toBeGreaterThan(0)
  })

  it('is about what the last reel adds: seven of Big Lulu\'s eight crowns already pay', () => {
    const def = get('big-lulu')
    if (def.family !== 'bally-em') throw new Error('big-lulu is a Bally')
    const row = def.strips.map(s => ((s.indexOf('LU') - 1 + def.stops) % def.stops + 0.5) / def.stops)
    const crowns = def.strips[7]!.filter(s => s === 'LU').length
    expect(lastReelOdds(def, rig(def, row))).toEqual({ good: crowns, of: def.stops })
    // and a big win that's safe whatever it does isn't suspense
    const five = row.map((r, i) => i < 5 ? r : (def.strips[i]!.findIndex((_, s) => def.strips[i]![(s + 1) % def.stops] === 'OR') + 0.5) / def.stops)
    expect(rig(def, five).totalPayout).toBeGreaterThan(BIG_WIN)
    expect(lastReelOdds(def, rig(def, five))).toBeNull()
  })

  it.each(machines.map(d => [d.id, d] as const))('%s: the odds don\'t depend on where the last reel really stopped', (_, def) => {
    const rand = mulberry32(7)
    let seen = 0
    for (let i = 0; i < 300; i++) {
      const out = spin(def, initMachineState(def), def.maxCoins, rand)
      const odds = lastReelOdds(def, out)
      if (odds !== null) {
        seen++
        expect(odds.good).toBeGreaterThan(0)
        expect(odds.good).toBeLessThan(odds.of)
      }
      const last = out.trace.draws.findIndex(d => /^reel(\d+)-(stop|virtual)$/.exec(d.label)?.[1] === String(out.grid.length))
      const moved = out.trace.draws.slice(0, last + 1).map(d => d.raw)
      moved[last] = (moved[last]! + 0.37) % 1
      expect(lastReelOdds(def, rig(def, moved))).toEqual(odds)
    }
    expect(seen).toBeLessThan(60) // rare enough to mean something
  })

  it('has nothing to say about a bonus already won, a wheel, or a respin', () => {
    const wheel = get('wonder-wheel')
    const state = initMachineState(wheel)
    state.wheel!.pending = true
    expect(lastReelOdds(wheel, spin(wheel, state, 3, () => 0.5))).toBeNull()
    for (const id of ['temple-of-gold', 'stock-rush']) {
      const def = get(id)
      expect(lastReelOdds(def, spin(def, initMachineState(def), def.maxCoins, mulberry32(3)))).toBeNull()
    }
  })
})
