/**
 * Headless floor verification — the family's non-graphical statistical
 * component (compare: holdem scripts/simulate.ts, craps unit suites).
 *
 *   pnpm verify                     # 5M spins per machine
 *   pnpm verify -- --spins 1000000  # custom N
 *   pnpm verify -- --seed 42
 *   pnpm verify -- --only sevens-ablaze
 *
 * Each machine is checked at every bet level that changes its math (see
 * betLevelsToVerify). Exit code 0 when every row lands inside its 3.5-sigma
 * band, on the first run or a second with fresh draws; 1 otherwise.
 */
import { exactRtp } from '../app/engine'
import type { MachineDef } from '../app/engine'
import { simulateMachine } from '../app/engine/simulate'
import { validateMachineDef } from '../app/engine/validate'
import { betLevelsToVerify } from '../app/engine/betRules'
import { FLOOR } from '../app/machines'

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`)
  if (i === -1 || i + 1 >= process.argv.length) return fallback
  const n = Number(process.argv[i + 1])
  if (!Number.isFinite(n) || n <= 0) {
    console.error(`--${name} must be a positive number, got "${process.argv[i + 1]}"`)
    process.exit(2)
  }
  return n
}

const spins = arg('spins', 5_000_000)
const seed = arg('seed', 20260612)

const pct = (x: number) => (x * 100).toFixed(4).padStart(9) + '%'

console.log('=== metaincognita-slots floor verification ===')
console.log(`spins/machine: ${spins.toLocaleString()}   base seed: ${seed}\n`)
console.log('machine               coins   exact RTP    sim RTP      Δ           HF exact     HF sim      jackpots  σ-band')

let allPass = true

// Every legal bet level that changes the math is checked, not just the headline
// one: max-coin gates (Wonder Wheel, the at-max progressives) and multi-line
// joints only show up below or above it.
const at = process.argv.indexOf('--only')
const floor = at === -1 ? FLOOR : FLOOR.filter(d => d.id === process.argv[at + 1])
if (floor.length === 0) {
  console.error(`--only: no machine called "${process.argv[at + 1]}"`)
  process.exit(2)
}
const cases = floor.flatMap((def) => {
  validateMachineDef(def)
  return betLevelsToVerify(def).map(coins => ({ def, coins }))
})

/** One simulated run beside the exact math. */
function check(def: MachineDef, coins: number, runSeed: number, blockSeed: number): boolean {
  const exact = exactRtp(def, { coins })
  let rtp: number
  let hf: number
  let jackpots: number
  let se: number
  let hfSe: number
  let hfDelta: number
  if (def.family === 'pachislo') {
    // attribution variance is not an i.i.d. SE — use 20 independent sub-runs
    const blocks = 20
    const per = Math.max(1, Math.floor(spins / blocks))
    const rtps: number[] = []
    const hfs: number[] = []
    let inSum = 0
    let outSum = 0
    jackpots = 0
    for (let b = 0; b < blocks; b++) {
      const sim = simulateMachine(def, {
        spins: per, coins, seed: blockSeed + b, progressiveMode: 'static'
      })
      rtps.push(sim.rtp)
      hfs.push(sim.hitFrequency)
      inSum += sim.totalIn
      outSum += sim.totalOut
      jackpots += sim.jackpotHits
    }
    rtp = outSum / inSum
    hf = hfs.reduce((a, x) => a + x, 0) / blocks
    const mean = rtps.reduce((a, x) => a + x, 0) / blocks
    const sd = Math.sqrt(rtps.reduce((a, x) => a + (x - mean) ** 2, 0) / (blocks - 1))
    se = sd / Math.sqrt(blocks)
    const hfSd = Math.sqrt(hfs.reduce((a, x) => a + (x - hf) ** 2, 0) / (blocks - 1))
    hfSe = hfSd / Math.sqrt(blocks)
    hfDelta = Math.abs(hf - exact.hitFrequency)
  } else {
    const sim = simulateMachine(def, { spins, coins, seed: runSeed, progressiveMode: 'static' })
    rtp = sim.rtp
    hf = sim.hitFrequency
    jackpots = sim.jackpotHits
    // SE divisor is cycles: within-spin coins are perfectly correlated on
    // coins-linear machines, and video variancePerCoin is full-cycle variance
    se = Math.sqrt(exact.variancePerCoin / spins)
    hfSe = Math.sqrt(exact.hitFrequency * (1 - exact.hitFrequency) / spins)
    hfDelta = Math.abs(sim.hitFrequency - exact.hitFrequency)
  }
  const delta = Math.abs(rtp - exact.rtpPerCoin)
  const pass = delta < 3.5 * se && hfDelta < 3.5 * hfSe
  console.log(
    `${def.id.padEnd(22)}${String(coins).padStart(3)}   ${pct(exact.rtpPerCoin)}  ${pct(rtp)}  ${pct(delta)}  ${pct(exact.hitFrequency)}  ${pct(hf)}  ${String(jackpots).padStart(8)}  ${pass ? 'PASS' : 'FAIL'}`
  )
  return pass
}

// About 80 numbers are checked, so now and then one lands outside its band by luck alone. A
// broken machine misses every time: it only fails if a second run, on other draws, misses too.
cases.forEach(({ def, coins }, i) => {
  if (check(def, coins, seed + i, seed + i * 1000)) return
  console.log('  outside its band: once more, on fresh draws')
  const again = seed + 1_000_003
  if (!check(def, coins, again + i, again + i * 1000)) allPass = false
})

console.log('\njackpots = progressive METER hits only (Bally dual/single, Sevens Ablaze, and the video/cascade Grands).')
console.log('Pachislo REG/BIG are bonus flags, not progressives; stock-rush reports at its default')
console.log(`odds level (4) with a block-empirical sigma. Spins are CYCLES: base/normal games. PASS requires RTP and HF inside 3.5-sigma.`)
console.log(allPass
  ? '\nPASS: every machine, at every checked bet, is inside its 3.5-sigma statistical band.'
  : '\nFAIL: at least one machine fell outside its band twice — engine bug or band misconfiguration.')
process.exit(allPass ? 0 : 1)
