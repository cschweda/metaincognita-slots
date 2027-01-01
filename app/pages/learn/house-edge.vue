<!-- app/pages/learn/house-edge.vue -->
<script setup lang="ts">
import { FLOOR } from '~/machines'
import { FLOOR_FACTS } from '~/utils/floorFacts'
import { formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const rows = FLOOR.map(d => ({ name: d.name, rtp: FLOOR_FACTS[d.id]!.rtp, houseEdge: 1 - FLOOR_FACTS[d.id]!.rtp }))
  .sort((a, b) => a.houseEdge - b.houseEdge)
/** dollars kept of every $100, on average */
const kept = Math.round(rows.reduce((a, r) => a + r.houseEdge, 0) / rows.length * 100)
</script>

<template>
  <LearnPamphlet to="/learn/house-edge">
    <LearnSection :title="`About $${kept} of every $100 you bet`">
      <div
        class="bills"
        role="img"
        :aria-label="`100 dollar bills. The casino keeps ${kept}.`"
      >
        <span
          v-for="n in 100"
          :key="n"
          :class="{ kept: n > 100 - kept }"
        />
      </div>
      <p><b>Green comes back to the players. Red stays with the casino.</b></p>
      <p>Every machine pays out a little less than it takes in. You won't notice it on one spin, or even in one evening, because luck is much louder. But it's always there, and over enough spins it's the only thing that matters.</p>
    </LearnSection>
    <LearnSection title="So why does my $50 vanish?">
      <p>Because you bet it again and again. An hour on a 25¢ machine is about 600 spins. That's $150 in bets, even if you only brought $50. The casino keeps its slice of the $150, not of the $50.</p>
      <NuxtLink
        to="/sim-lab"
        class="go"
      >See it happen to 1,000 people</NuxtLink>
    </LearnSection>
    <LearnSection title="Some machines keep much more than others">
      <p>This is what each one keeps from every $100 bet, at its full bet. Some keep more if you bet less.</p>
      <ul class="bars">
        <li
          v-for="r in rows"
          :key="r.name"
        >
          <span>{{ r.name }}</span><b :style="{ width: `${Math.max(22, r.houseEdge / rows.at(-1)!.houseEdge * 100)}%` }">${{ (r.houseEdge * 100).toFixed(2) }}</b>
        </li>
      </ul>
      <p>Some machines have a jackpot that grows with every bet. Here they're figured at its starting size. As it grows the machine keeps a little less, but the odds of winning it don't change.</p>
      <LearnDisclosure label="The casino's words for this">
        <p>The slice is the <b>house edge</b>. The part that comes back is the <b>RTP</b>, short for return to player. A machine that keeps $8 of every $100 has a house edge of 8% and an RTP of 92%.</p>
        <p>Nothing here is a guess. Each figure is worked out from every way that machine's own reels can land.</p>
        <table>
          <thead><tr><th>Machine</th><th>RTP</th><th>House edge</th></tr></thead><tbody>
            <tr
              v-for="r in rows"
              :key="r.name"
            >
              <td>{{ r.name }}</td><td>{{ formatPercent(r.rtp) }}</td><td>{{ formatPercent(r.houseEdge) }}</td>
            </tr>
          </tbody>
        </table>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>

<style scoped>
.bills { display: grid; grid-template-columns: repeat(20, 1fr); gap: 4px; }
.bills span { aspect-ratio: 1.7; border-radius: 3px; background: #4e8a5a; }
.bills .kept { background: #b93d25; }
.bars { display: grid; gap: 7px; font-size: 15px; }
.bars li { display: grid; grid-template-columns: 150px 1fr; align-items: center; gap: 10px; }
.bars b { padding: 3px 8px; border-radius: 4px; background: #b93d25; color: #fff; }
@media (max-width: 560px) {
  .bills { grid-template-columns: repeat(10, 1fr); }
  .bars li { grid-template-columns: 118px 1fr; }
}
</style>
