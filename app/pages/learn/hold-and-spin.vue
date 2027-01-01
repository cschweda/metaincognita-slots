<!-- app/pages/learn/hold-and-spin.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { RUBY_OF_GARGOYLE } from '~/machines/ruby-of-gargoyle'
import { formatPercent, formatOdds } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const cfg = RUBY_OF_GARGOYLE.holdAndSpin!

// Board size is 15 cells (hardcoded in app/engine/video.ts, lines 130, 212, 238, 257)
const BOARD_SIZE = 15

// Per-cell lock probability per respin: p = respinOrbNumer / respinOrbDenom
// From config: respinOrbNumer=2, respinOrbDenom=24 → p = 2/24 ≈ 0.0833
const p = cfg.respinOrbNumer / cfg.respinOrbDenom
const INIT_RESPINS = cfg.respins // 3
const TRIGGER = cfg.triggerCount // 6 (starting filled count)

// Markov chain: absorbing states over (filled, respinsLeft)
// Each respin: the number of new locks among (BOARD_SIZE - filled) empty cells
// is Binomial(empty, p). If ≥1 new: filled += k, respinsLeft resets to INIT_RESPINS.
// If 0 new: respinsLeft -= 1. Absorb when filled == BOARD_SIZE or respinsLeft == 0.
function binomProb(n: number, k: number, prob: number): number {
  if (k < 0 || k > n) return 0
  if (k === 0) return Math.pow(1 - prob, n)
  let coeff = 1
  for (let i = 0; i < k; i++) coeff = (coeff * (n - i)) / (i + 1)
  return coeff * Math.pow(prob, k) * Math.pow(1 - prob, n - k)
}

interface MarkovResult {
  pFill: number
  eFilled: number
  endDist: { filled: number, prob: number }[]
}

function solveMarkov(startFilled: number, startRespins: number): MarkovResult {
  let states = new Map<string, number>()
  states.set(`${startFilled},${startRespins}`, 1.0)

  let pFill = 0
  const absorbed = new Map<number, number>() // filled -> prob

  let iter = 0
  while (states.size > 0 && iter < 10000) {
    iter++
    const next = new Map<string, number>()
    for (const [key, prob] of states) {
      const comma = key.indexOf(',')
      const filled = Number(key.slice(0, comma))
      const respins = Number(key.slice(comma + 1))
      const empty = BOARD_SIZE - filled

      for (let k = 0; k <= empty; k++) {
        const bProb = binomProb(empty, k, p)
        if (bProb < 1e-15) continue
        const tp = prob * bProb
        if (k === 0) {
          // No new locks
          const newRespins = respins - 1
          if (newRespins <= 0) {
            absorbed.set(filled, (absorbed.get(filled) ?? 0) + tp)
          } else {
            const nk = `${filled},${newRespins}`
            next.set(nk, (next.get(nk) ?? 0) + tp)
          }
        } else {
          const newFilled = filled + k
          if (newFilled >= BOARD_SIZE) {
            pFill += tp
          } else {
            const nk = `${newFilled},${INIT_RESPINS}`
            next.set(nk, (next.get(nk) ?? 0) + tp)
          }
        }
      }
    }
    states = next
  }

  let eFilled = pFill * BOARD_SIZE
  const endDist: { filled: number, prob: number }[] = []
  for (const [f, pr] of absorbed) {
    eFilled += f * pr
    endDist.push({ filled: f, prob: pr })
  }
  if (pFill > 0) endDist.push({ filled: BOARD_SIZE, prob: pFill })
  endDist.sort((a, b) => a.filled - b.filled)

  return { pFill, eFilled, endDist }
}

const result = computed(() => solveMarkov(TRIGGER, INIT_RESPINS))
const pFillOdds = computed(() => formatOdds(result.value.pFill))
const eFilledStr = computed(() => result.value.eFilled.toFixed(2))

// Per-respin continue probability (P(at least 1 new lock) given k empty cells)
// At the start of each respin from the trigger state (6 filled, 9 empty)
const pContinueRows = computed(() => {
  // Show a range of filled counts and their P(continue)
  return [6, 7, 8, 9, 10, 11, 12, 13, 14].map((filled) => {
    const empty = BOARD_SIZE - filled
    const pMiss = binomProb(empty, 0, p)
    const pContinue = 1 - pMiss
    return { filled, empty, pMiss, pContinue }
  })
})
</script>

<template>
  <LearnPamphlet to="/learn/hold-and-spin">
    <LearnSection
      title="Hardly ever"
      :figure="pFillOdds"
      :label="`The chance that Ruby of Gargoyle's bonus fills all ${BOARD_SIZE} spaces, starting from ${TRIGGER} rubies`"
    >
      <p>Land {{ TRIGGER }} rubies and the bonus begins. They lock in place, and the other spaces spin again. You get {{ INIT_RESPINS }} tries.</p>
      <p>On each try, every empty space has a {{ formatOdds(p) }} chance of catching a new ruby. Catch even one and your tries go <b>back to {{ INIT_RESPINS }}</b>. That's the hook: it always feels as if one more will do it.</p>
      <p>But every ruby you catch leaves one less space to catch the next. The board gets harder to fill as it fills up. On average it stops at about <b>{{ eFilledStr }} of {{ BOARD_SIZE }}</b>.</p>
      <table>
        <thead><tr><th>Rubies on the board</th><th>Spaces left</th><th>Chance this try catches one</th></tr></thead><tbody>
          <tr
            v-for="row in pContinueRows"
            :key="row.filled"
          >
            <td>{{ row.filled }}</td><td>{{ row.empty }}</td><td>{{ formatPercent(row.pContinue, 1) }}</td>
          </tr>
        </tbody>
      </table>
      <LearnDisclosure label="Show where the board stops">
        <table>
          <thead><tr><th>Rubies at the end</th><th>How often</th><th>Odds</th></tr></thead><tbody>
            <tr
              v-for="row in result.endDist"
              :key="row.filled"
            >
              <td>{{ row.filled }}{{ row.filled === BOARD_SIZE ? ' (the Grand)' : '' }}</td><td>{{ formatPercent(row.prob) }}</td><td>{{ formatOdds(row.prob) }}</td>
            </tr>
          </tbody>
        </table>
        <p>These are exact. We followed every way the bonus can go, one try at a time.</p>
      </LearnDisclosure>
      <LearnDisclosure label="The casino's words for this">
        <p>The bonus is called <b>hold and spin</b>, and each try is a <b>respin</b>. Filling the board pays the <b>Grand</b>, the top jackpot. Mathematicians call a game like this, where the next step depends only on where you are now, a <b>Markov chain</b>.</p>
      </LearnDisclosure>
      <p>Some of those rubies are gems that multiply the rest. <NuxtLink to="/learn/gargoyles-eye">See what they're worth</NuxtLink>.</p>
    </LearnSection>
  </LearnPamphlet>
</template>
