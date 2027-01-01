<!-- app/pages/learn/cascade-tumble.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { TEMPLE_OF_GOLD } from '~/machines/temple-of-gold'
import { formatOdds, formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const def = TEMPLE_OF_GOLD
const cells = def.cols * def.rows // 20
const totalWeight = Object.values(def.weights).reduce((a, w) => a + w, 0)

/** Exact binomial tail P(X >= k) for X ~ Bin(n, p) — small n, do it directly. */
function binomTail(n: number, p: number, k: number): number {
  let sum = 0
  for (let i = k; i <= n; i++) {
    let c = 1
    for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1)
    sum += c * p ** i * (1 - p) ** (n - i)
  }
  return sum
}

// Per-symbol odds of paying (8+ anywhere) on the FIRST drop — closed-form exact.
const symbolRows = computed(() => Object.keys(def.paytable).map((sym) => {
  const p = def.weights[sym]! / totalWeight
  return {
    label: def.symbols[sym]?.label ?? sym,
    weight: def.weights[sym]!,
    p,
    hit8: binomTail(cells, p, def.minMatch)
  }
}))

// The Grand trigger: 6+ Golden Idols on the initial 20-cell drop — exact.
const idolP = computed(() => def.weights[def.idolSymbol]! / totalWeight)
const grandOdds = computed(() => binomTail(cells, idolP.value, def.grandTrigger))
/** Exact P(X >= k and Y >= k) for two symbols' counts among n cells. */
function bothTail(n: number, p: number, q: number, k: number): number {
  let sum = 0
  for (let i = k; i <= n - k; i++) {
    let c = 1
    for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1)
    sum += c * p ** i * (1 - p) ** (n - i) * binomTail(n - i, q / (1 - p), k)
  }
  return sum
}
// P(at least one symbol pays on the first drop), exact: add the symbols up, then
// take off the drops where two pay at once (three can't: 3 × 8 > 20 cells).
const anyFirstDropPay = computed(() => {
  const rows = symbolRows.value
  return rows.reduce((a, r, i) =>
    a + r.hit8 - rows.slice(i + 1).reduce((b, s) => b + bothTail(cells, r.p, s.p, def.minMatch), 0), 0)
})
</script>

<template>
  <LearnPamphlet to="/learn/cascade-tumble">
    <LearnSection
      title="One bet can pay more than once"
      :figure="`×${def.multiplierLadder.join(', ×')}`"
      label="What each win in a row is multiplied by on Temple of Gold"
    >
      <p>Temple of Gold has no lines to match. If the same symbol shows up <b>{{ def.minMatch }} times or more, anywhere</b>, it pays.</p>
      <p>Then the winners shatter. What's left falls down, new symbols drop in from the top, and the machine looks again. If that pays too, it's worth more, and it all happens again. One dollar can pay up to {{ def.maxTumbles }} times.</p>
    </LearnSection>
    <LearnSection
      title="Does all that falling mean I win more often?"
      :figure="formatPercent(anyFirstDropPay, 1)"
      label="of first drops pay something"
    >
      <p>No. Nothing falls unless the first drop has already paid, so {{ formatPercent(anyFirstDropPay, 1) }} is how often you win anything at all. The falling makes some wins <b>bigger</b>. It never makes them more frequent.</p>
      <p>It does make the machine <em>feel</em> generous, because something is always moving. Its X-ray shows what each fall really paid.</p>
      <LearnDisclosure label="Show the odds for each symbol">
        <table>
          <thead><tr><th>Symbol</th><th>In any one space</th><th>{{ def.minMatch }} or more in {{ cells }} spaces</th></tr></thead><tbody>
            <tr
              v-for="r in symbolRows"
              :key="r.label"
            >
              <td>{{ r.label }}</td><td>{{ formatPercent(r.p) }}</td><td>{{ formatOdds(r.hit8) }}</td>
            </tr>
          </tbody>
        </table>
        <p>The Grand jackpot needs {{ def.grandTrigger }} Golden Idols on the first drop: {{ formatOdds(grandOdds) }}.</p>
      </LearnDisclosure>
      <LearnDisclosure label="The casino's words for this">
        <p>Paying anywhere is a <b>scatter</b> pay. The falling is a <b>tumble</b> or a <b>cascade</b>, and the growing multiplier is the <b>ladder</b>.</p>
        <p>The exact odds of a whole chain are hard to work out, because every fall depends on the one before. We follow every possible refill (a <b>Markov chain</b>), leaving out only ones too rare to matter, then check the answer against millions of simulated spins. It's all on the machine's <b>PAR sheet</b>, the maker's own math.</p>
      </LearnDisclosure>
    </LearnSection>
    <LearnSection title="Try it without losing a cent">
      <p>Temple of Gold is always free play. It keeps an honest count of what you <em>would</em> have spent at $1 a spin, and after every spin it tells you what really happened: a real win, a win that paid less than the bet, a close call, or a plain loss.</p>
      <NuxtLink
        to="/game?m=temple-of-gold"
        class="go"
      >Play Temple of Gold</NuxtLink>
    </LearnSection>
  </LearnPamphlet>
</template>
