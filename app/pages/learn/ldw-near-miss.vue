<!-- app/pages/learn/ldw-near-miss.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
// The real Canal Royale, played 10,000 times in the worker. Same spins every visit.
import { LDW_PAID_SPINS as N, type LdwExperimentResult } from '~/utils/ldwExperiment'
import { ldwExperimentAsync } from '~/utils/rtpClient'
import { formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const exp = ref<LdwExperimentResult | null>(null)
onMounted(async () => {
  exp.value = await ldwExperimentAsync()
})
const rows = computed(() => exp.value === null
  ? []
  : [
      { name: 'paid nothing', n: N - exp.value.wins },
      { name: 'rang the bells, but paid less than the bet', n: exp.value.ldw },
      { name: 'gave back exactly the bet', n: exp.value.evens },
      { name: 'paid more than the bet', n: exp.value.trueWins }
    ])
</script>

<template>
  <LearnPamphlet to="/learn/ldw-near-miss">
    <LearnSection
      title="Most of the time, just bells"
      :figure="exp ? formatPercent(exp.ldwShareOfWins, 0) : 'Spinning…'"
      label="of the “wins” on Canal Royale paid back less than the bet"
    >
      <p>You bet 25 credits and win 14. The lights flash, the bells ring, the number counts up. And you just lost 11 credits.</p>
      <p>A modern machine throws a party for every payout, even when it's smaller than your bet. So an evening can <em>feel</em> like winning while your money goes down.</p>
      <p>It works because nothing on a real machine compares what you won with what you bet. That sum is left to you, in the middle of the music. This casino does it for you: every result says whether you're up or down.</p>
    </LearnSection>
    <LearnSection :title="`What ${N.toLocaleString('en-US')} spins look like`">
      <p v-if="!exp">
        Spinning Canal Royale {{ N.toLocaleString('en-US') }} times…
      </p>
      <table v-else>
        <thead><tr><th>The spin…</th><th>Spins</th><th>Share</th></tr></thead><tbody>
          <tr
            v-for="r in rows"
            :key="r.name"
          >
            <td>{{ r.name }}</td><td>{{ r.n.toLocaleString('en-US') }}</td><td>{{ formatPercent(r.n / N, 1) }}</td>
          </tr>
        </tbody>
      </table>
      <p>Your browser just played these on the real Canal Royale, at the full bet. You get the same spins every time you open this page. Free games aren't counted, because nothing was bet on them.</p>
      <LearnDisclosure label="The casino's words for this">
        <p>Researchers call it a <b>loss disguised as a win</b>, or <b>LDW</b>. Its cousin is the <b>near miss</b>, the jackpot that stops one row away: {{ exp ? exp.nearMissLosses.toLocaleString('en-US') : 'some' }} of these losing spins stopped one gondola short of the free games. <NuxtLink to="/learn/telnaes-reels">Read about almost winning</NuxtLink>.</p>
      </LearnDisclosure>
    </LearnSection>
    <LearnSection title="Hear the truth after every spin">
      <p>Temple of Gold is free play, and it names every result for what it is: a real win, a win that lost money, a close call, or a plain loss.</p>
      <NuxtLink
        to="/game?m=temple-of-gold"
        class="go"
      >Play Temple of Gold</NuxtLink>
    </LearnSection>
  </LearnPamphlet>
</template>
