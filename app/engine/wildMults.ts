import { cellAt, rowsOf } from './videoAwards'
import type { SymbolId, VideoMachineDef } from './types'

/** Exact value of one free game whose wilds each draw a multiplier (Thunderhoof). */

interface Face { p: number, scatter: boolean, worth: Map<SymbolId, number> }

/** Everything one reel can show: each stop, with each draw for each wild in the window. */
function facesOf(def: VideoMachineDef, strip: SymbolId[]): Face[] {
  const mults = def.freeSpins!.wildMults!
  const range = mults.reduce((s, w) => s + w.weight, 0)
  const paying = [...new Set(def.paytable.map(e => e.symbol))]
  return strip.flatMap((_, stop) => {
    const cells = rowsOf(def).map(row => cellAt(strip, stop, row))
    let wilds = [{ p: 1 / strip.length, sum: 0 }]
    for (const c of cells) {
      if (c === def.wildSymbol) wilds = wilds.flatMap(x => mults.map(w => ({ p: x.p * w.weight / range, sum: x.sum + w.mult })))
    }
    return wilds.map(({ p, sum }) => ({
      p,
      scatter: def.scatter !== null && cells.includes(def.scatter.symbol),
      worth: new Map(paying.map(s => [s, sum + cells.filter(c => c === s).length]))
    }))
  })
}

/**
 * E[B], E[B^2] and E[B x 1(trigger)] of one free game, in credits at x1.
 * B is a sum over paytable entries, and each entry is a product over reels: what
 * the reel is worth inside the run, "nothing here" just past it, 1 beyond. Reels
 * are independent, so the mean of a product is the product of the means, for one
 * entry or for a pair of them. No sampling, and no walk through every spin.
 */
export function freeWaysMoments(def: VideoMachineDef, bet: number): { mean: number, meanSq: number, meanTrig: number } {
  const reels = def.strips.map(strip => facesOf(def, strip))
  const factor = (face: Face, e: { symbol: SymbolId, length: number }, r: number): number => {
    const worth = face.worth.get(e.symbol)!
    return r < e.length ? worth : r === e.length ? Number(worth === 0) : 1
  }
  /** scatter pay by number of reels showing one */
  const scatterPay = def.strips.map((_, i) => i + 1).reduce<number[]>((a, k) => [...a, (def.scatter?.pays[k] ?? 0) * bet], [0])
  const trig = def.scatter?.triggerCount ?? 99
  /** mean of a product over reels, split by how many reels show a scatter */
  const byScatters = (f: (face: Face, r: number) => number): number[] => reels.reduce<number[]>((dist, faces, r) => {
    const next = new Array<number>(dist.length + 1).fill(0)
    for (const face of faces) {
      const x = face.p * f(face, r)
      if (x === 0) continue
      dist.forEach((d, k) => {
        next[k + Number(face.scatter)]! += d * x
      })
    }
    return next
  }, [1])

  let mean = 0
  let meanSq = 0
  let meanTrig = 0
  const add = (pay: number, dist: number[]): void => dist.forEach((p, k) => {
    mean += pay * p
    meanSq += 2 * pay * p * scatterPay[k]!
    if (k >= trig) meanTrig += pay * p
  })
  for (const e of def.paytable) {
    add(e.pay, byScatters((face, r) => factor(face, e, r)))
    for (const other of def.paytable) {
      meanSq += e.pay * other.pay * reels.reduce((prod, faces, r) =>
        prod * faces.reduce((s, face) => s + face.p * factor(face, e, r) * factor(face, other, r), 0), 1)
    }
  }
  byScatters(() => 1).forEach((p, k) => {
    const pay = scatterPay[k]!
    mean += pay * p
    meanSq += pay * pay * p
    if (k >= trig) meanTrig += pay * p
  })
  return { mean, meanSq, meanTrig }
}

/** Largest multiplier the wilds can make together, and its chance in one free game. */
export function topWildMult(def: VideoMachineDef): { mult: number, chance: number } | null {
  const mults = def.freeSpins?.wildMults
  if (mults === undefined) return null
  const best = mults.reduce((a, b) => b.mult > a.mult ? b : a)
  const share = best.weight / mults.reduce((s, w) => s + w.weight, 0)
  const wild = def.strips.filter(s => s.includes(def.wildSymbol!))
  return {
    mult: best.mult ** wild.length,
    chance: wild.reduce((p, strip) => p * strip.reduce((sum, _, stop) => {
      const n = rowsOf(def).filter(row => cellAt(strip, stop, row) === def.wildSymbol).length
      return sum + (1 - (1 - share) ** n) / strip.length
    }, 0), 1)
  }
}

/** Every multiplier the wilds can make together in one free game, taking the best
 *  wild on each reel, with its chance. x1 means no wild landed at all. */
export function wildLadder(def: VideoMachineDef): { mult: number, chance: number }[] {
  const mults = def.freeSpins?.wildMults
  if (mults === undefined) return []
  const range = mults.reduce((s, w) => s + w.weight, 0)
  let dist = new Map([[1, 1]])
  for (const strip of def.strips.filter(s => s.includes(def.wildSymbol!))) {
    const reel = new Map<number, number>()
    strip.forEach((_, stop) => {
      let best = new Map([[1, 1 / strip.length]])
      for (const row of rowsOf(def)) {
        if (cellAt(strip, stop, row) !== def.wildSymbol) continue
        const next = new Map<number, number>()
        for (const [m, p] of best) {
          for (const w of mults) next.set(Math.max(m, w.mult), (next.get(Math.max(m, w.mult)) ?? 0) + p * w.weight / range)
        }
        best = next
      }
      for (const [m, p] of best) reel.set(m, (reel.get(m) ?? 0) + p)
    })
    const next = new Map<number, number>()
    for (const [a, p] of dist) {
      for (const [b, q] of reel) next.set(a * b, (next.get(a * b) ?? 0) + p * q)
    }
    dist = next
  }
  return [...dist].map(([mult, chance]) => ({ mult, chance })).sort((a, b) => a.mult - b.mult)
}
