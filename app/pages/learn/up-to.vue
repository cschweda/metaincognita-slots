<!-- app/pages/learn/up-to.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { topWildMult, wildLadder } from '~/engine/wildMults'
import { useExactRtp } from '~/composables/useExactRtp'
import { THUNDERHOOF as def } from '~/machines/thunderhoof'
import { formatOdds, formatPercent } from '~/utils/format'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const ladder = wildLadder(def)
const top = topWildMult(def)!
const noWild = ladder[0]!.chance
const average = ladder.reduce((s, r) => s + r.mult * r.chance, 0)

const SPINS_AN_HOUR = 600
const report = useExactRtp(() => def, () => ({}))
const trigger = computed(() => report.value?.breakdown.find(b => b.entryId === 'free-spins')?.probability ?? null)
/** free games in one bonus, on average: extra horseshoes add more */
const games = computed(() => trigger.value === null ? null : def.freeSpins!.count / (1 - def.freeSpins!.count * trigger.value))
const spins = computed(() => trigger.value === null || games.value === null ? null : 1 / (trigger.value * games.value * top.chance))
/** an average wait, without pretending to know it to the spin */
const roughly = (n: number): string => whole(Math.round(n / 1000) * 1000)
const whole = (n: number): string => Math.round(n).toLocaleString('en-US')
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
      What “up to ×{{ top.mult }}” means
    </h1>
    <p class="text-neutral-400 text-sm">
      Thunderhoof's sign says free game wilds pay up to ×{{ top.mult }}. It is true. It is also the
      least useful number on the machine.
    </p>

    <LearnSection
      title="Every multiplier, and how often it comes"
      :headline="formatOdds(top.chance)"
      :headline-label="`Chance of ×${top.mult} in one free game`"
    >
      <template #intuition>
        <p>
          A wild is a symbol that stands in for others. In Thunderhoof's free games each wild also
          carries ×2 or ×3, and wilds on different reels multiply each other. Only three reels have
          wilds, so the best you can do is ×3 on all three: 3 × 3 × 3 = {{ top.mult }}.
        </p>
        <p>
          In <strong>{{ formatPercent(noWild, 1) }}</strong> of free games no wild lands at all. The
          average works out at about <strong>×{{ average.toFixed(1) }}</strong>.
        </p>
      </template>
      <table
        class="w-full text-sm"
        data-test="ladder"
      >
        <thead class="text-neutral-400 text-left">
          <tr>
            <th class="py-1 pr-2 font-normal">
              Best the wilds can make
            </th>
            <th class="py-1 px-2 font-normal">
              <span class="sr-only">Picture of the chance</span>
            </th>
            <th class="py-1 pl-2 text-right font-normal">
              Chance in one free game
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-800/60">
          <tr
            v-for="r in ladder"
            :key="r.mult"
          >
            <td class="py-1 pr-2 text-neutral-200">
              {{ r.mult === 1 ? 'No wild' : `×${r.mult}` }}
            </td>
            <td
              class="w-1/2 px-2"
              aria-hidden="true"
            >
              <span
                class="block h-2.5 min-w-px rounded-sm bg-amber-400"
                :style="{ width: `${r.chance * 100}%` }"
              />
            </td>
            <td class="py-1 pl-2 text-right font-mono text-amber-300">
              {{ r.chance >= 0.01 ? formatPercent(r.chance, 1) : formatOdds(r.chance) }}
            </td>
          </tr>
        </tbody>
      </table>
    </LearnSection>

    <LearnSection
      title="How long until you see it?"
      :headline="spins === null ? 'working it out…' : `about ${roughly(spins)} spins`"
      :headline-label="`Average wait for one ×${top.mult}`"
    >
      <template #intuition>
        <p v-if="trigger !== null && games !== null && spins !== null">
          First you need the free games, which start about once in {{ whole(1 / trigger) }} spins and
          give you about {{ games.toFixed(1) }} games. Then three reels have to show a ×3 wild
          together. At {{ SPINS_AN_HOUR }} spins an hour, that is about
          <strong>{{ whole(spins / SPINS_AN_HOUR) }} hours</strong> of play.
        </p>
        <p>
          And ×{{ top.mult }} multiplies whatever the wilds complete. If only small symbols line up
          with them, it is ×{{ top.mult }} of something small. If nothing lines up, it is ×{{ top.mult }}
          of nothing.
        </p>
      </template>
    </LearnSection>

    <LearnSection title="Reading the words “up to”">
      <template #intuition>
        <p>
          “Up to” names the best thing that can happen and leaves out how often. When you see it,
          on a slot machine or anywhere else, ask two questions: <strong>how often?</strong> and
          <strong>what happens the rest of the time?</strong>
        </p>
        <p>
          Every machine here answers both. The X-ray gives the odds, and the PAR sheet lists every
          win with its chance.
        </p>
      </template>
      <LearnDisclosure label="Show the math">
        <p>
          Each of the three reels has one wild among 24 stops, and the window shows four of them, so a
          wild is in view 4 times in 24. One wild in four carries ×3. That makes a ×3 wild on one
          reel 1 in 24, and on all three 1 in 24 × 24 × 24 = {{ formatOdds(top.chance).replace('1 in ', '') }}.
        </p>
        <p>
          The wins people remember also need the right symbols, which is why
          <NuxtLink
            to="/learn/volatility"
            class="text-amber-400 hover:text-amber-300 underline underline-offset-2"
          >volatility</NuxtLink> matters as much as the headline.
        </p>
      </LearnDisclosure>
    </LearnSection>
  </div>
</template>
