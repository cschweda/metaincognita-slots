<!-- app/pages/learn/gargoyles-eye.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { RUBY_OF_GARGOYLE } from '~/machines/ruby-of-gargoyle'
import { formatPercent, formatOdds } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const cfg = RUBY_OF_GARGOYLE.holdAndSpin!
const orbValues = cfg.orbValues

// Separate gems (have mult) from credit orbs
const gems = orbValues.filter((o): o is { mult: number, weight: number } => 'mult' in o && o.mult !== undefined)
const totalWeight = orbValues.reduce((s, o) => s + o.weight, 0)
const gemWeight = gems.reduce((s, o) => s + o.weight, 0)

// P(a collected orb is a gem) = gemWeight / totalWeight = 2/176
const pGem = gemWeight / totalWeight

// average face of a gem = (2×1 + 3×1) / (1+1) = 2.5
const eMult = gems.reduce((s, o) => s + o.mult * o.weight, 0) / gemWeight

// All orbValue rows for the full table
const orbRows = computed(() =>
  orbValues.map(o => ({
    label: 'mult' in o ? `×${o.mult} gem` : `${(o as { credits: number, weight: number, label?: string }).credits} credits${(o as { credits: number, weight: number, label?: string }).label ? ` (${(o as { credits: number, weight: number, label?: string }).label})` : ''}`,
    weight: o.weight,
    prob: o.weight / totalWeight,
    isGem: 'mult' in o
  }))
)
</script>

<template>
  <LearnPamphlet to="/learn/gargoyles-eye">
    <LearnSection
      title="It triples your rubies, if it comes alone"
      :figure="formatOdds(pGem)"
      label="The chance that a ruby you catch in the bonus is a gem"
    >
      <p>In Ruby of Gargoyle's bonus, each ruby you catch is worth some credits. Now and then one is a gem instead, marked ×2 or ×3. When the bonus ends, your credits are added up and multiplied by the gem. A ×3 on its own triples everything.</p>
    </LearnSection>
    <LearnSection title="Two gems add. They don't multiply.">
      <p>Catch a ×2 and a ×3, and it's easy to think you have ×6. You have ×5, because this machine adds them: 2 + 3. Say your rubies came to 500 credits:</p>
      <table><thead><tr><th>Your gems</th><th>You'd hope for</th><th>You get</th></tr></thead><tbody><tr><td>×3</td><td>1,500</td><td>1,500</td></tr><tr><td>×2 and ×3</td><td>3,000</td><td><b>2,500</b></td></tr><tr><td>×3 and ×3</td><td>4,500</td><td><b>3,000</b></td></tr></tbody></table>
      <p>Some machines do multiply them. The sign rarely tells you which, and with several gems the gap gets huge. And if you fill the whole board, the jackpot is paid as it is: gems don't change it.</p>
      <LearnDisclosure label="Show what each ruby can be">
        <table>
          <thead><tr><th>A ruby turns out to be</th><th>How often</th></tr></thead><tbody>
            <tr
              v-for="row in orbRows"
              :key="row.label"
            >
              <td>{{ row.label }}</td><td>{{ formatPercent(row.prob) }}</td>
            </tr>
          </tbody>
        </table>
        <p>A gem, when one comes, is worth ×{{ eMult.toFixed(1) }} on average.</p>
      </LearnDisclosure>
      <LearnDisclosure label="The casino's words for this">
        <p>A gem is a <b>multiplier</b>. Multipliers that add are <b>additive</b>. Ones that multiply each other are <b>multiplicative</b>.</p>
      </LearnDisclosure>
      <p>Want to know <NuxtLink to="/learn/hold-and-spin">how often that board fills</NuxtLink>?</p>
    </LearnSection>
  </LearnPamphlet>
</template>
