<!-- app/pages/learn/big-jackpot.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
// Big Lulu's million, taken apart. Every figure comes from her own reels and pays.
import { exactRtp } from '~/engine'
import { BIG_LULU as def } from '~/machines/big-lulu'
import { formatCents, formatCentsExact, formatOdds, formatPercent } from '~/utils/format'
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
  <div class="px-4 py-8 max-w-[760px] mx-auto space-y-8">
    <nav class="text-xs text-neutral-400">
      <NuxtLink
        to="/learn"
        class="hover:text-amber-400"
      >← Learn</NuxtLink>
    </nav>
    <h1 class="text-3xl font-bold">
      The million-dollar jackpot, up close
    </h1>
    <p class="text-neutral-400 text-sm">
      Big Lulu asks $10 a pull and offers $1,000,000. Here is what that offer is worth.
    </p>

    <LearnSection
      title="How long is 1 in 25.6 billion?"
      :headline="`${formatOdds(top.probability)}`"
      headline-label="Chance of eight Lulus on one pull"
    >
      <template #intuition>
        <p>
          She has eight reels with 20 stops each, and one Lulu on each reel. All eight have to
          stop on her at once, so the chance is 1 in 20, eight times over. Each extra reel
          makes the jackpot 20 times rarer, and that adds up faster than anyone expects.
        </p>
        <p>
          Pull the handle once a second, day and night, and you would wait about
          <strong>{{ years }} years</strong> on average. Players on the way there would put
          <strong>${{ whole(pulls * bet / 100 / 1e9) }} billion</strong> into the machine to see
          one prize of $1 million.
        </p>
        <p>
          Now a real lifetime: {{ PULLS_AN_HOUR }} pulls an hour, four hours a day, every day for
          fifty years. That is {{ whole(lifetime) }} pulls, and the chance of ever seeing the
          jackpot is <strong>{{ formatPercent(lifetimeChance, 2) }}</strong>.
        </p>
      </template>
    </LearnSection>

    <LearnSection
      title="So where does your money come back from?"
      :headline="`${formatCentsExact(report.rtpPerCoin * bet)} of every ${formatCents(bet)}`"
      headline-label="What Big Lulu pays back, on average"
    >
      <template #intuition>
        <p>
          Almost all of it comes from cherries, oranges, plums, bells and sevens. The jackpot
          fills the sign, but its share of each $10 is far less than one cent.
        </p>
      </template>
      <table
        class="w-full text-sm"
        data-test="where-from"
      >
        <thead class="text-neutral-400 text-left">
          <tr>
            <th class="py-1 pr-2 font-normal">
              Kind of win
            </th>
            <th class="py-1 px-2 text-right font-normal">
              How often
            </th>
            <th class="py-1 pl-2 text-right font-normal">
              Its share of each $10
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-800/60">
          <tr
            v-for="r in bySymbol"
            :key="r.name"
          >
            <td class="py-1 pr-2 text-neutral-200">
              {{ r.name }}
            </td>
            <td class="py-1 px-2 text-right font-mono text-neutral-300">
              {{ formatOdds(r.chance) }}
            </td>
            <td class="py-1 pl-2 text-right font-mono text-amber-300">
              {{ r.back * bet < 0.5 ? `$${(r.back * bet / 100).toFixed(5)}` : formatCentsExact(r.back * bet) }}
            </td>
          </tr>
        </tbody>
      </table>
    </LearnSection>

    <LearnSection
      title="Would a bigger jackpot help you?"
      :headline="formatPercent(payback, 4)"
      :headline-label="`Payback with a prize of ${prize(millions)}`"
    >
      <template #intuition>
        <p>
          Try it. Change the prize and nothing else, and watch the payback.
        </p>
      </template>
      <div
        class="flex flex-wrap gap-2"
        role="group"
        aria-label="Size of the jackpot"
      >
        <UButton
          v-for="m in PRIZES"
          :key="m"
          :variant="m === millions ? 'solid' : 'outline'"
          :aria-pressed="m === millions"
          color="primary"
          size="sm"
          data-test="prize"
          @click="millions = m"
        >
          {{ prize(m) }}
        </UButton>
      </div>
      <p class="text-neutral-300 leading-relaxed">
        A prize ten times bigger would cost the casino almost nothing, because it is almost never
        paid. That is why the number on the sign tells you so little about the machine under it.
        Look for the payback instead: it is on every PAR sheet here.
      </p>
      <LearnDisclosure label="Show the math">
        <p>
          Chance of the jackpot: (1 ÷ 20)⁸ = {{ formatOdds(top.probability) }}.
        </p>
        <p>
          Its value on one pull: $1,000,000 × that chance = ${{ (top.probability * 1e6).toFixed(6) }}.
          Divided by the $10 bet, it adds {{ (top.probability * 1e6 / 10 * 100).toFixed(5) }}
          percentage points to a payback of {{ formatPercent(report.rtpPerCoin, 4) }}.
        </p>
        <p>
          The house keeps the rest, about {{ formatCentsExact((1 - report.rtpPerCoin) * bet) }} a
          pull. Real jackpots that grow as people play are different: see
          <NuxtLink
            to="/learn/house-edge"
            class="text-amber-400 hover:text-amber-300 underline underline-offset-2"
          >house edge</NuxtLink>.
        </p>
      </LearnDisclosure>
    </LearnSection>
  </div>
</template>
