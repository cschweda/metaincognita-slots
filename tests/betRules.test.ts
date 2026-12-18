import { describe, expect, it } from 'vitest'
import { betLevelsToVerify, requiredBet } from '../app/engine/betRules'
import { spin, initMachineState, mulberry32 } from '../app/engine'
import { FLOOR } from '../app/machines'

describe('betLevelsToVerify', () => {
  const byId = (id: string) => FLOOR.find(m => m.id === id)!

  it('checks every level on small machines, the extremes on wide ones, one on locked ones', () => {
    expect(betLevelsToVerify(byId('wonder-wheel'))).toEqual([1, 2, 3])
    expect(betLevelsToVerify(byId('sevens-ablaze'))).toEqual([1, 2])
    expect(betLevelsToVerify(byId('canal-royale'))).toEqual([1, 25])
    expect(betLevelsToVerify(byId('stock-rush'))).toEqual([3])
    expect(betLevelsToVerify(byId('temple-of-gold'))).toEqual([100])
  })

  it('agrees with the engine: every listed level spins, and a locked machine rejects the rest', () => {
    for (const def of FLOOR) {
      for (const coins of betLevelsToVerify(def)) {
        expect(() => spin(def, initMachineState(def), coins, mulberry32(1)), `${def.id} @ ${coins}`).not.toThrow()
      }
      // cascade is locked by policy (its Grand ignores the stake), not by an engine throw
      if (requiredBet(def) !== null && def.maxCoins > 1 && def.family !== 'cascade') {
        expect(() => spin(def, initMachineState(def), 1, mulberry32(1)), `${def.id} @ 1`).toThrow()
      }
    }
  })
})
