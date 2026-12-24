// app/utils/howItPays.ts
// The "How this pays" demonstration: one plain sentence, plus example paths to
// draw on the reels (row per reel, from the left). Null = no demo written yet.
import type { MachineDef } from '~/engine'
import { topWildMult } from '~/engine/wildMults'
import { formatCredits } from '~/utils/format'
import { waysIn } from '~/utils/payTag'
import { pluralize } from '~/utils/winLines'

export interface HowItPays {
  sentence: string
  paths: number[][]
}

export function howItPays(def: MachineDef): HowItPays | null {
  if (def.family === 'video' && def.betMode.kind === 'ways') {
    const pots = def.potBonus
    if (pots !== undefined) {
      return {
        sentence: `Three or more matching symbols on neighboring reels, starting from the left, pay at any height. Each pot coin that lands has the same 1 in ${pots.boilDenom} chance to boil its pot and start the bonus, however full the pot looks.`,
        paths: [[1, 1, 1], [0, 2, 1], [2, 1, 0, 1], [1, 0, 2, 0, 2]]
      }
    }
    if (def.freeSpins?.wildMults !== undefined) {
      return {
        sentence: `Three or more matching symbols on neighboring reels, starting from the left, pay at any height: ${formatCredits(waysIn(def))} ways. In free games every sunset wild multiplies the ways through it, and wilds on different reels multiply each other, up to ×${topWildMult(def)!.mult}.`,
        paths: [[1, 1, 1], [0, 3, 2], [3, 1, 0, 2], [2, 0, 3, 1, 2]]
      }
    }
    return {
      sentence: 'There are no lines. Three or more matching symbols on neighboring reels, starting from the left, pay at any height: 3 × 3 × 3 × 3 × 3 = 243 ways.',
      paths: [[1, 1, 1], [0, 2, 1], [2, 1, 0, 1], [1, 0, 2, 0, 2]]
    }
  }
  if (def.family === 'video' && def.betMode.kind === 'lines') {
    const { lines } = def.betMode
    const hold = def.holdAndSpin
    if (hold !== null) {
      const orb = def.symbols[hold.orbSymbol]?.label ?? 'orb'
      return {
        sentence: `Three or more matching symbols pay on any of ${lines.length} zigzag lines, starting from the left. Or land ${hold.triggerCount} ${pluralize(orb)} anywhere: they lock in place and start the bonus.${hold.orbValues.some(v => 'mult' in v) ? ' Eye gems multiply what you lock.' : ''}`,
        paths: [0, 3, 4, 6, 9].map(i => lines[i]!)
      }
    }
    const paths = [0, 3, 4, 6, 9].map(i => lines[i]!)
    const b = def.buildBonus
    if (b !== undefined) {
      return {
        sentence: `Three or more matching symbols pay on any of ${lines.length} zigzag lines, starting from the left. Or land ${b.triggerCount} hammers anywhere to start building. Every lot has the same ${b.landNumer} in ${b.landDenom} chance on every try, whatever stands around it.`,
        paths
      }
    }
    const d = def.boardBonus
    if (d !== undefined) {
      const least = Math.min(...Object.keys(d.rolls).map(Number))
      return {
        sentence: `Three or more matching symbols pay on any of ${lines.length} zigzag lines, starting from the left. Or land ${least} dice anywhere: they buy ${d.rolls[least]} rolls around the board, and doubles roll again. The dice remember nothing.`,
        paths
      }
    }
    if (def.giant !== undefined) {
      return {
        sentence: `Three or more matching symbols pay on any of ${lines.length} zigzag lines, starting from the left. A giant symbol fills nine boxes, but it is one draw, and it pays only if the first reel matches it.`,
        paths
      }
    }
    return {
      sentence: `${lines.length} invisible lines zigzag across the reels. Three or more matching symbols on one line, starting from the left, pay. Here are a few of them.`,
      paths: [0, 3, 4, 6, 9].map(i => lines[i]!)
    }
  }
  if (def.family === 'cascade') {
    return {
      sentence: `No lines here: ${def.minMatch} or more of one treasure anywhere pays. Winners shatter, new pieces drop in, and each new win in the same spin multiplies more, up to ×${Math.max(...def.multiplierLadder)}. ${def.grandTrigger} Golden Idols on the first drop win the Grand.`,
      paths: [] // the cabinet lights scattered pieces instead of a path
    }
  }
  if (def.family === 'wheel') {
    return {
      sentence: `Only the center line counts. At ${def.maxCoins} coins, a WHEEL there on the last reel wins one free turn of the big wheel, for the prize it stops on. NO PRIZE spaces are real stops, and come up more often than they look.`,
      paths: [[1, 1, 1], [1, 1, 1]]
    }
  }
  if (def.family === 'bally-em') {
    const all = def.strips.length === 5 ? 'five' : 'four'
    if (def.payMode === 'lines') {
      return {
        sentence: `Three or more matching symbols on a lit line, starting from the left, pay. Bars need all ${all}; cherries pay from just one. Each coin lights one more line: middle, then top, then bottom.`,
        paths: [[1, 1, 1], [0, 0, 0], [2, 2, 2]]
      }
    }
    if (def.maxCoins === 1) {
      const top = def.paytable[0]!
      return {
        sentence: `Only the middle row counts. Three or more matching symbols, starting from the left, pay, and cherries pay from just one. The million needs ${pluralize(def.symbols[top.symbol]!.label)} on all ${def.strips.length} reels.`,
        paths: [[1, 1, 1], [1, 1, 1, 1, 1], [1]]
      }
    }
    return {
      sentence: `Only the middle line counts. Three or more matching symbols, starting from the left, pay. Bars need all ${all}; cherries pay from just one. More coins multiply what you win, but ${def.strips.length} Sevens pay the jackpot only with ${def.maxCoins} coins in.`,
      paths: [[1, 1, 1], [1]]
    }
  }
  if (def.family === 'stepper') {
    const three = def.wildSymbol === null ? '' : ` A ${def.symbols[def.wildSymbol]!.label} stands in for any seven or bar: one doubles the prize, two pay four times.`
    const meter = def.progressive === null ? '' : ` The jackpot needs ${def.maxCoins} coins.`
    return {
      sentence: `Only the middle line counts. Three matching symbols pay, any three bars pay a little, and cherries pay from just one.${three} Each coin multiplies the prize.${meter}`,
      paths: [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]]
    }
  }
  if (def.family === 'pachislo') {
    return {
      sentence: 'Three of a kind pay on any of five lines: three straight, two diagonal. Cherries pay from the first reel alone. Three 7s start the big bonus; 7, 7, BAR starts the regular one.',
      paths: [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]]
    }
  }
  return null
}
