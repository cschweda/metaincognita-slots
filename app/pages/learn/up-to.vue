<!-- app/pages/learn/up-to.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { topWildMult, wildLadder } from '~/engine/wildMults'
import { useExactRtp } from '~/composables/useExactRtp'
import { THUNDERHOOF as def } from '~/machines/thunderhoof'
import { formatOdds, formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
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
  <LearnPamphlet to="/learn/up-to">
    <p>Thunderhoof's sign says free game wilds pay up to ×{{ top.mult }}. It's true. It's also the least useful number on the machine.</p>
    <LearnSection
      title="It can happen. It almost never does."
      :figure="formatOdds(top.chance)"
      :label="`Chance of ×${top.mult} in one free game`"
    >
      <p>A wild is a symbol that stands in for others. In Thunderhoof's free games each wild also carries ×2 or ×3, and wilds on different reels multiply each other. Only three reels have wilds, so the best you can do is ×3 on all three: 3 × 3 × 3 = {{ top.mult }}.</p>
      <p>In <b>{{ formatPercent(noWild, 1) }}</b> of free games no wild lands at all. The average works out at about <b>×{{ average.toFixed(1) }}</b>.</p>
      <table data-test="ladder">
        <thead><tr><th>Best the wilds can make</th><th><span class="sr-only">Picture of the chance</span></th><th>Chance in one free game</th></tr></thead><tbody>
          <tr
            v-for="r in ladder"
            :key="r.mult"
          >
            <td>{{ r.mult === 1 ? 'No wild' : `×${r.mult}` }}</td><td
              class="w-2/5"
              aria-hidden="true"
            >
              <span
                class="bar"
                :style="{ width: `${r.chance * 100}%` }"
              />
            </td><td>{{ r.chance >= 0.01 ? formatPercent(r.chance, 1) : formatOdds(r.chance) }}</td>
          </tr>
        </tbody>
      </table>
    </LearnSection>
    <LearnSection
      title="How long until you see it?"
      :figure="spins === null ? 'Working it out…' : `about ${roughly(spins)} spins`"
      :label="`Average wait for one ×${top.mult}`"
    >
      <p v-if="trigger !== null && games !== null && spins !== null">
        First you need the free games, which start about once in {{ whole(1 / trigger) }} spins and give you about {{ games.toFixed(1) }} games. Then three reels have to show a ×3 wild together. At {{ SPINS_AN_HOUR }} spins an hour, that's about <b>{{ whole(spins / SPINS_AN_HOUR) }} hours</b> of play.
      </p>
      <p>And ×{{ top.mult }} multiplies whatever the wilds complete. If only small symbols line up with them, it's ×{{ top.mult }} of something small. If nothing lines up, it's ×{{ top.mult }} of nothing.</p>
    </LearnSection>
    <LearnSection title="Two questions to ask">
      <p>“Up to” names the best thing that can happen and leaves out how often. When you see it, on a slot machine or anywhere else, ask: <b>how often?</b> And <b>what happens the rest of the time?</b></p>
      <p>Every machine here answers both. The X-ray gives the odds, and the PAR sheet lists every win with its chance.</p>
      <LearnDisclosure label="Show the math">
        <p>Each of the three reels has one wild among 24 stops, and the window shows four of them, so a wild is in view 4 times in 24. One wild in four carries ×3. That makes a ×3 wild on one reel 1 in 24, and on all three 1 in 24 × 24 × 24 = {{ formatOdds(top.chance).replace('1 in ', '') }}.</p>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>

<style scoped>
.bar { display: block; height: 10px; min-width: 1px; border-radius: 2px; background: #b93d25; }
</style>
