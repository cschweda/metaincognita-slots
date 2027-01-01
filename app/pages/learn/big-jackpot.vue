<!-- app/pages/learn/big-jackpot.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
// Big Lulu's million, taken apart. Every figure comes from her own reels and pays.
import { exactRtp } from '~/engine'
import { BIG_LULU as def } from '~/machines/big-lulu'
import { formatCents, formatCentsExact, formatOdds, formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const report = exactRtp(def)
const bet = def.denominationCents
const top = report.breakdown.find(b => b.entryId === def.topAwardEntryId)!
const pulls = 1 / top.probability
const years = Math.round(pulls / (365.25 * 86_400))
const whole = (n: number): string => Math.round(n).toLocaleString('en-US')

// a long life of slots: four hours a day, every day, for fifty years
const PULLS_AN_HOUR = 600
const lifetime = PULLS_AN_HOUR * 4 * 365 * 50
const lifetimeChance = 1 - (1 - top.probability) ** lifetime

/** Payback by symbol: how much of each $10 comes home through each kind of win. */
const bySymbol = computed(() => {
  const sums = new Map<string, { chance: number, back: number }>()
  for (const e of def.paytable) {
    const b = report.breakdown.find(x => x.entryId === e.id)
    if (b === undefined) continue
    const name = e.id === def.topAwardEntryId ? 'The $1,000,000 jackpot' : e.symbol === def.paytable[0]!.symbol ? '3 to 7 Lulus' : `${def.symbols[e.symbol]!.label} wins`
    const was = sums.get(name) ?? { chance: 0, back: 0 }
    sums.set(name, { chance: was.chance + b.probability, back: was.back + b.probability * e.pay })
  }
  return [...sums].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.back - a.back)
})

const PRIZES = [1, 2, 10, 100, 1000]
const millions = ref(1)
const payback = computed(() => report.rtpPerCoin + top.probability * (millions.value - 1) * 100_000_000 / bet)
const prize = (m: number): string => m === 1000 ? '$1 billion' : `$${m} million`
</script>

<template>
  <LearnPamphlet to="/learn/big-jackpot">
    <p>Big Lulu asks $10 a pull and offers $1,000,000. Here's what that offer is worth.</p>
    <LearnSection
      title="Not in this lifetime"
      :figure="formatOdds(top.probability)"
      label="Chance of eight Lulus on one pull"
    >
      <p>She has eight reels with 20 stops each, and one Lulu on each reel. All eight have to stop on her at once, so the chance is 1 in 20, eight times over. Every extra reel makes the jackpot 20 times rarer.</p>
      <p>Pull the handle once a second, day and night, and you would wait about <b>{{ years }} years</b> on average. Players on the way there would put <b>${{ whole(pulls * bet / 100 / 1e9) }} billion</b> into the machine to see one prize of $1 million.</p>
      <p>Now a real lifetime: {{ PULLS_AN_HOUR }} pulls an hour, four hours a day, every day for fifty years. That's {{ whole(lifetime) }} pulls, and the chance of ever seeing the jackpot is <b>{{ formatPercent(lifetimeChance, 2) }}</b>.</p>
    </LearnSection>
    <LearnSection
      title="So where does your money come back from?"
      :figure="`${formatCentsExact(report.rtpPerCoin * bet)} of every ${formatCents(bet)}`"
      label="What Big Lulu pays back, on average"
    >
      <p>Almost all of it comes from cherries, oranges, plums, bells and sevens. The jackpot fills the sign, but its share of each $10 is far less than one cent.</p>
      <table data-test="where-from">
        <thead><tr><th>Kind of win</th><th>How often</th><th>Its share of each $10</th></tr></thead><tbody>
          <tr
            v-for="r in bySymbol"
            :key="r.name"
          >
            <td>{{ r.name }}</td><td>{{ formatOdds(r.chance) }}</td><td>{{ r.back * bet < 0.5 ? `$${(r.back * bet / 100).toFixed(5)}` : formatCentsExact(r.back * bet) }}</td>
          </tr>
        </tbody>
      </table>
    </LearnSection>
    <LearnSection
      title="Would a bigger jackpot help you?"
      :figure="`$${(payback * 100).toFixed(2)} of every $100`"
      :label="`Comes back with a prize of ${prize(millions)}`"
    >
      <p>Try it. Change the prize and nothing else, and watch the number.</p>
      <div
        class="picks"
        role="group"
        aria-label="Size of the jackpot"
      >
        <button
          v-for="m in PRIZES"
          :key="m"
          type="button"
          :aria-pressed="m === millions"
          data-test="prize"
          @click="millions = m"
        >
          {{ prize(m) }}
        </button>
      </div>
      <p>A prize ten times bigger would cost the casino almost nothing, because it's almost never paid. That's why the number on the sign tells you so little about the machine under it. Look for what the machine pays back instead: it's on every PAR sheet here.</p>
      <LearnDisclosure label="Show the math">
        <p>Chance of the jackpot: (1 ÷ 20)⁸ = {{ formatOdds(top.probability) }}.</p>
        <p>Its value on one pull: $1,000,000 × that chance = ${{ (top.probability * 1e6).toFixed(6) }}. The machine pays back {{ formatPercent(report.rtpPerCoin, 4) }} in all, and the jackpot is only {{ (top.probability * 1e6 / 10 * 100).toFixed(5) }} of those points.</p>
        <p>The house keeps the rest, about {{ formatCentsExact((1 - report.rtpPerCoin) * bet) }} a pull. Jackpots that grow as people play are different: see <NuxtLink to="/learn/house-edge">how much the casino keeps</NuxtLink>.</p>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>
