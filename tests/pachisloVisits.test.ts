// Bonuses you draw but don't land are left behind when you walk away, so on a
// short visit aim matters. In its own file because it plays 600,000 games.
import { describe, expect, it } from 'vitest'
import { initMachineState } from '../app/engine'
import { controlStops, spinPachislo } from '../app/engine/pachislo'
import { mulberry32 } from '../app/engine/rng'
import { STOCK_RUSH } from '../app/machines/stock-rush'

describe('Stock Rush: a short visit pays careful players more', () => {
  type Target = Parameters<typeof controlStops>[3]
  type Presses = [number, number, number]
  const aimCache = new Map<string, Presses>()
  /** three presses that land the flag now, as a perfect player would find */
  function aimed(target: Target): Presses {
    const key = JSON.stringify(target)
    const known = aimCache.get(key)
    if (known !== undefined) return known
    for (let a = 0; a < 21; a++) {
      for (let b = 0; b < 21; b++) {
        for (let c = 0; c < 21; c++) {
          if (controlStops(STOCK_RUSH, [a, b, c], 3, target).realized) {
            aimCache.set(key, [a, b, c])
            return [a, b, c]
          }
        }
      }
    }
    throw new Error(`no presses land ${key}`)
  }
  function visits(aim: boolean, games: number, n: number): number {
    let coinsIn = 0
    let paidOut = 0
    for (let v = 0; v < n; v++) {
      const state = initMachineState(STOCK_RUSH)
      const rand = mulberry32(Math.imul(v + 1, 2654435761))
      for (let paid = 0; paid < games;) {
        const p = state.pachislo!
        const flag = p.smallQueue[0] ?? p.bonusQueue[0]
        let presses: Presses | undefined
        if (aim && !p.bonus && flag !== undefined) {
          presses = aimed(flag.startsWith('cherry')
            ? { kind: 'cherry', row: flag === 'cherry-top' ? 0 : flag === 'cherry-mid' ? 1 : 2 } as Target
            : { kind: 'combo', flag } as Target)
        }
        const out = spinPachislo(STOCK_RUSH, state, 3, rand, presses)
        coinsIn += out.coinsIn
        paidOut += out.totalPayout
        if (out.coinsIn > 0) paid++
      }
    }
    return paidOut / coinsIn
  }

  it('about 66% back at random against 82% with perfect aim over 100 games, as /learn/pachislo says', () => {
    const random = visits(false, 100, 3000)
    const aim = visits(true, 100, 3000)
    // one standard error is about 1.8 points at 3,000 visits
    expect(Math.abs(random - 0.66)).toBeLessThan(0.05)
    expect(Math.abs(aim - 0.82)).toBeLessThan(0.05)
    expect(aim - random).toBeGreaterThan(0.08)
  })
})
