<!-- app/pages/learn/telnaes-reels.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { DIAMOND_DOUBLER } from '~/machines/diamond-doubler'
import { SEVENS_ABLAZE } from '~/machines/sevens-ablaze'
import { WONDER_WHEEL } from '~/machines/wonder-wheel'
import { formatOdds, formatPercent } from '~/utils/format'
import { teaseRate } from '~/utils/teaseRate'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const def = DIAMOND_DOUBLER
const jackpotSymbol = 'DW' // Diamond Wild — top pay (3×DW = 1,000 coins)

// Per-reel physical vs virtual analysis
const reelRows = computed(() => {
  return def.physicalStrips.map((strip, r) => {
    const vMap = def.virtualMaps[r]!
    const physCount = strip.filter(s => s === jackpotSymbol).length
    const virtCount = vMap.filter(idx => strip[idx] === jackpotSymbol).length
    return {
      reel: r + 1,
      physStops: strip.length,
      virtStops: vMap.length,
      physCount,
      virtCount,
      physProb: physCount / strip.length,
      virtProb: virtCount / vMap.length
    }
  })
})

// Per-symbol weight table for reel 1 (index 0)
const reel1Rows = computed(() => {
  const strip = def.physicalStrips[0]!
  const vMap = def.virtualMaps[0]!
  const symbols = [...new Set(strip)]
  return symbols.map((sym) => {
    const physCount = strip.filter(s => s === sym).length
    const virtCount = vMap.filter(idx => strip[idx] === sym).length
    return {
      symbol: def.symbols[sym]?.label ?? sym,
      physCount,
      virtCount,
      physProb: physCount / strip.length,
      virtProb: virtCount / vMap.length
    }
  }).sort((a, b) => b.virtCount - a.virtCount)
})

// Combined 3-reel jackpot odds (product across all reels)
const physJackpot = computed(() => reelRows.value.reduce((acc, r) => acc * r.physProb, 1))
const virtJackpot = computed(() => reelRows.value.reduce((acc, r) => acc * r.virtProb, 1))
const r1 = reelRows.value[0]!
/** how much rarer the jackpot is than the reels make it look */
const rarer = physJackpot.value / virtJackpot.value

// Weighted reels against the same reels with every stop equally likely.
const wheel = teaseRate(WONDER_WHEEL)
const sevens = teaseRate(SEVENS_ABLAZE)
</script>

<template>
  <LearnPamphlet to="/learn/telnaes-reels">
    <LearnSection
      title="The reels you see aren't the reels that count"
      :figure="formatOdds(virtJackpot)"
      :label="`The real odds of Diamond Doubler's top prize. Count the symbols on its reels and you'd guess ${formatOdds(physJackpot)}.`"
    >
      <p>On the oldest machines, every stop on a reel was as likely as any other. If you could see one jackpot symbol among 22 stops, your chance was 1 in 22.</p>
      <p>In 1984 an inventor named Inge Telnaes patented a cleverer way. A computer picks from a much longer hidden list, and each line on the list points to a stop on the reel. Give a stop plenty of lines and it comes up all the time. Give the jackpot only a few, and it hardly ever does.</p>
      <p>Diamond Doubler works like this. Each reel has <b>{{ r1.physStops }} stops you can see</b> and a hidden list of <b>{{ r1.virtStops }} lines</b>. The jackpot symbol gets {{ r1.virtCount }} lines on the first reel and 2 on each of the others. That makes the top prize about {{ rarer.toFixed(1) }} times rarer than it looks.</p>
    </LearnSection>
    <LearnSection
      title="So they can show you the jackpot and not pay it"
      :figure="formatPercent(wheel.actual)"
      :label="`How often Wonder Wheel's top symbol stops just above or below the line on at least one reel. If every stop were equally likely, it would be ${formatPercent(wheel.unweighted)}.`"
    >
      <p>Look at what sits next to the jackpot symbol. If its neighbors get plenty of lines on the hidden list, the jackpot keeps stopping one row away. It feels close. It isn't.</p>
      <p>It depends on how the maker set the list. On Sevens Ablaze the top symbol stops one row away <em>less</em> often than it would by chance: {{ formatPercent(sevens.actual) }} instead of {{ formatPercent(sevens.unweighted) }}. And Canal Royale has no hidden list at all, so its close calls are plain luck. They still get to you.</p>
      <p><b>A near miss is just a miss.</b> The next spin has exactly the same odds as the last one. Open a machine's X-ray and it will point out near misses as they happen.</p>
      <LearnDisclosure label="The casino's words for this">
        <p>The stops you can see are <b>physical stops</b>. The hidden list is the <b>virtual reel</b>, and its lines are <b>virtual stops</b>. Almost winning is a <b>near miss</b>.</p>
      </LearnDisclosure>
      <LearnDisclosure label="Show the numbers">
        <p>The jackpot symbol on each reel of Diamond Doubler. Multiply the three reels together and you get the odds of all three at once.</p>
        <table>
          <thead><tr><th>Reel</th><th>Lines on the list</th><th>It looks like</th><th>It really is</th></tr></thead><tbody>
            <tr
              v-for="row in reelRows"
              :key="row.reel"
            >
              <td>Reel {{ row.reel }}</td><td>{{ row.virtCount }} of {{ row.virtStops }}</td><td>{{ formatOdds(row.physProb) }}</td><td>{{ formatOdds(row.virtProb) }}</td>
            </tr>
          </tbody>
        </table>
        <p>Every symbol on the first reel:</p>
        <table>
          <thead><tr><th>Symbol</th><th>It looks like</th><th>It really is</th></tr></thead><tbody>
            <tr
              v-for="row in reel1Rows"
              :key="row.symbol"
            >
              <td>{{ row.symbol }}</td><td>{{ formatPercent(row.physProb) }}</td><td>{{ formatPercent(row.virtProb) }}</td>
            </tr>
          </tbody>
        </table>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>
