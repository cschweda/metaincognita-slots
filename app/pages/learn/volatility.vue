<!-- app/pages/learn/volatility.vue -->
<script setup lang="ts">
import { FLOOR } from '~/machines'
import { FLOOR_FACTS } from '~/utils/floorFacts'
import { formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const rows = FLOOR.map((d) => {
  const { rtp, variance, hits } = FLOOR_FACTS[d.id]!
  const edge = 1 - rtp
  return { id: d.id, name: d.name, rtp, quiet: 1 - hits, sd: Math.sqrt(variance), n0: edge > 0 ? variance / (edge * edge) : null }
}).sort((a, b) => b.sd - a.sd)
const wild = rows[0]!
const tame = rows.at(-1)!
const diamond = rows.find(r => r.id === 'diamond-doubler')!
const sevens = rows.find(r => r.id === 'sevens-ablaze')!
const spins = (n: number): string => Math.round(n).toLocaleString('en-US')
</script>

<template>
  <LearnPamphlet to="/learn/volatility">
    <LearnSection
      title="Because they save it up for a big one"
      :figure="`${(wild.sd / tame.sd).toFixed(1)} times wilder`"
      :label="`How much harder ${wild.name} swings than ${tame.name}, the calmest machine here`"
    >
      <p>Two machines can keep the same slice of your money and feel nothing alike. One pays a little, often. The other pays nothing for ages and then pays a lot.</p>
      <p>
        Diamond Doubler and Sevens Ablaze keep almost the same: ${{ ((1 - diamond.rtp) * 100).toFixed(2) }} and ${{ ((1 - sevens.rtp) * 100).toFixed(2) }} of every $100. But Sevens Ablaze saves part of its money for a jackpot, so its ride is {{ (sevens.sd / diamond.sd).toFixed(1) }} times rougher.
      </p>
      <table>
        <thead><tr><th>Machine</th><th>Spins that pay nothing</th><th>How wild</th></tr></thead><tbody>
          <tr
            v-for="r in rows"
            :key="r.id"
          >
            <td>{{ r.name }}</td><td>{{ formatPercent(r.quiet, 0) }}</td><td>{{ (r.sd / tame.sd).toFixed(1) }}</td>
          </tr>
        </tbody>
      </table>
      <p>The calmest machine counts as 1.0. A 2.0 swings twice as hard.</p>
    </LearnSection>
    <LearnSection title="Is a wild machine a worse deal?">
      <p>Not for that reason. What it keeps and how wild it is are two separate things. A wild machine just lets luck hide the casino's slice for longer. You have a better chance of a big night, and a better chance of an early one.</p>
      <p>Keep playing, though, and the slice always wins in the end.</p>
      <NuxtLink
        to="/sim-lab"
        class="go"
      >Watch 1,000 people find out</NuxtLink>
      <LearnDisclosure label="The casino's words for this">
        <p>How wild a machine is is its <b>volatility</b>. It's measured by the <NuxtLink to="/learn/glossary#sd-per-coin">standard deviation per coin</NuxtLink>: how far one spin usually lands from the average.</p>
        <p><NuxtLink to="/learn/glossary#n0">N₀</NuxtLink> is how many spins it takes before the casino's slice usually outweighs luck.</p>
        <table>
          <thead><tr><th>Machine</th><th>RTP</th><th>Standard deviation</th><th>N₀</th></tr></thead><tbody>
            <tr
              v-for="r in rows"
              :key="r.id"
            >
              <td>{{ r.name }}</td><td>{{ formatPercent(r.rtp) }}</td><td>{{ r.sd.toFixed(2) }}</td><td>{{ r.n0 === null ? '—' : spins(r.n0) }}</td>
            </tr>
          </tbody>
        </table>
        <p>All at the full bet. Stock Rush can hold prizes back, so its figures describe the ride but don't predict a single visit.</p>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>
