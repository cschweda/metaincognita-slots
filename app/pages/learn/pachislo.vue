<!-- app/pages/learn/pachislo.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { STOCK_RUSH } from '~/machines/stock-rush'
import { exactRtp } from '~/engine'
import { formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const def = STOCK_RUSH

// The six operator settings, each computed exactly from the machine definition.
const levels = computed(() => def.oddsLevels.map((_, i) => {
  const rtp = exactRtp(def, { oddsLevel: i + 1 }).rtpPerCoin
  return { level: i + 1, rtp, houseEdge: 1 - rtp, isDefault: i + 1 === def.defaultOddsLevel }
}))
</script>

<template>
  <LearnPamphlet to="/learn/pachislo">
    <LearnSection title="Yes. But the prize was decided before you pressed.">
      <p>Pachislo machines come from Japan. The reels spin until you stop each one with a button, so it looks like the one slot where you're in charge.</p>
      <p>Here's what really happens. The moment you start a game, a hidden lottery runs. It might draw a cherry, a bell, a bonus, or nothing. If it draws a prize, the machine is now <b>allowed</b> to pay it. If it draws nothing, no win can land, however well you aim.</p>
      <p>The reels enforce it. When you press, the reel can slide up to <b>4 more stops</b>. If you have a prize coming, it slides to help you. If you don't, it slides past. We tried all 9,261 ways of stopping Stock Rush's three reels, and none gives you a prize the lottery didn't draw.</p>
    </LearnSection>
    <LearnSection
      title="So does aiming matter at all?"
      figure="$82 or $66"
      label="What came back from every $100 over pretend visits of 100 games: with perfect aim, and pressing at random"
    >
      <p>A little. If you miss a bonus you've been given, it waits in the machine until you land it. Aim well and you collect sooner. Walk away while one is waiting, and you leave it behind.</p>
      <p>Keep playing forever and it evens out: aim changes <b>when</b> you're paid, not <b>how much</b>. And $82 is still less than $100.</p>
    </LearnSection>
    <LearnSection title="The owner has a key">
      <p>Inside the cabinet is a switch with six settings. It changes how often the hidden lottery draws a prize. Same machine, same reels, same pays, and you can't tell from outside. Parlors sometimes set a machine to lose money, to draw a crowd.</p>
      <table>
        <thead><tr><th>Setting</th><th>Comes back from every $100</th></tr></thead><tbody>
          <tr
            v-for="l in levels"
            :key="l.level"
          >
            <td>{{ l.level }}{{ l.isDefault ? ' (the usual one here)' : '' }}</td><td>${{ (l.rtp * 100).toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>
      <p>You can turn the same key here, and watch the odds change in the X-ray.</p>
      <NuxtLink
        to="/game?m=stock-rush"
        class="go"
      >Play Stock Rush</NuxtLink>
      <LearnDisclosure label="The casino's words for this">
        <p>A prize the lottery draws is a <b>flag</b>. The sliding is the <b>slip</b>. A prize that's waiting is in <b>stock</b>. A small bonus is a <b>REG</b> and a big one is a <b>BIG</b>. The owner's key is the <b>operator setting</b>.</p>
        <table>
          <thead><tr><th>Operator setting</th><th>RTP</th><th>House edge</th></tr></thead><tbody>
            <tr
              v-for="l in levels"
              :key="l.level"
            >
              <td>{{ l.level }}</td><td>{{ formatPercent(l.rtp) }}</td><td>{{ formatPercent(l.houseEdge) }}</td>
            </tr>
          </tbody>
        </table>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>
