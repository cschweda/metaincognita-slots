<!-- app/pages/learn/myths.vue -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
// A live, seeded independence experiment: a quarter-million spins of the REAL
// Sevens Ablaze engine, hit rates conditioned on what just happened. Same
// seed, same numbers, every visit — the experiment lives in
// ~/utils/mythsExperiment so the worker, the fallback, and the tests all run
// the same code.
import { MYTHS_SPINS as N, type MythsExperimentResult } from '~/utils/mythsExperiment'
import { mythsExperimentAsync } from '~/utils/rtpClient'
import { formatOdds, formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const exp = ref<MythsExperimentResult | null>(null)
onMounted(async () => {
  // Runs in the rtp.worker in real browsers — first paint never waits on
  // 250,000 spins. Same seed, same numbers, exactly as promised below.
  exp.value = await mythsExperimentAsync()
})

const after10 = (r: MythsExperimentResult): number =>
  r.buckets.find(b => b.label.startsWith('after 10+'))?.hitRate ?? 0
</script>

<template>
  <LearnPamphlet to="/learn/myths">
    <LearnSection
      title="“It hasn't paid in ages. It has to hit soon.”"
      :figure="exp ? `${formatPercent(exp.overallHitRate, 1)} and ${formatPercent(after10(exp), 1)}` : 'Spinning…'"
      label="How often Sevens Ablaze pays on any spin, and right after ten or more losses in a row"
    >
      <p>No. A slot machine has no memory. Every spin is a fresh draw, and nothing inside is counting your losses or saving up a win.</p>
      <p>We spun Sevens Ablaze {{ N.toLocaleString('en-US') }} times and sorted the spins by what had just happened. Whatever came before, the next spin pays just as often:</p>
      <p v-if="!exp">
        Still spinning…
      </p>
      <table v-else>
        <thead><tr><th>The spin came…</th><th>Spins</th><th>It paid</th></tr></thead><tbody>
          <tr><td>at any time</td><td>{{ exp.spins.toLocaleString('en-US') }}</td><td>{{ formatPercent(exp.overallHitRate, 1) }}</td></tr><tr
            v-for="b in exp.buckets"
            :key="b.label"
          >
            <td>{{ b.label }}</td><td>{{ b.samples.toLocaleString('en-US') }}</td><td>{{ formatPercent(b.hitRate, 1) }}</td>
          </tr>
        </tbody>
      </table>
      <p>Tiny differences are luck. The spins are the same every time you open this page.</p>
    </LearnSection>
    <LearnSection
      title="“The jackpot is due.”"
      :figure="exp ? formatOdds(1 / exp.expectedGap) : 'Spinning…'"
      label="The odds of the top prize on Sevens Ablaze, on every single spin"
    >
      <p v-if="exp && exp.jackpotGaps">
        It never is. In our {{ N.toLocaleString('en-US') }} spins the jackpot landed {{ exp.jackpots }} times. Once, the next one took only <b>{{ exp.jackpotGaps.min.toLocaleString('en-US') }}</b> spins. Another time it took <b>{{ exp.jackpotGaps.max.toLocaleString('en-US') }}</b>. The odds were the same the whole way.
      </p>
      <p>A jackpot that grows is different in one way: the prize gets bigger as people play. Your chance of winning it doesn't.</p>
    </LearnSection>
    <LearnSection title="“This one's hot. That one's gone cold.”">
      <p>Streaks are real. {{ exp ? `Our longest drought was ${exp.longestDrought} spins without a cent.` : '' }} But you can only see a streak looking back. It says nothing about the next spin, so picking a “hot” machine changes the story you'll tell, not your odds.</p>
      <p>One machine here looks as if it remembers. Stock Rush can hold a bonus you've already been given until you land it. <NuxtLink to="/learn/pachislo">See how that works</NuxtLink>.</p>
      <LearnDisclosure label="The casino's words for this">
        <p>Believing you're due is the <b>gambler's fallacy</b>. Spins that don't affect each other are <b>independent</b>. The thing that picks each result is the <b>RNG</b>, the random number generator. Open a machine's X-ray and you can see the numbers it drew.</p>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>
