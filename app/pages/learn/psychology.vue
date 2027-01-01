<!-- app/pages/learn/psychology.vue -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
// The floor's persuasion toolkit, demonstrated on THIS floor's own machinery.
// The live numbers reuse the cached LDW experiment (10,000 seeded Canal Royale
// spins in the rtp.worker) — no new math, the same receipts the LDW page shows.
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
</script>

<template>
  <LearnPamphlet to="/learn/psychology">
    <p>None of this needs a crooked machine. The odds can be exactly as advertised and the room still gets your evening. All of it is running on this floor right now, on purpose, so you can catch it.</p>
    <LearnSection
      title="It celebrates your losses"
      :figure="exp ? formatPercent(exp.ldwShareOfWins, 0) : 'Spinning…'"
      label="of the “wins” on Canal Royale paid back less than the bet"
    >
      <p>Bet 25, win 14, and the machine plays you a tune. You remember the tune, not the sum. The machines here do it too, but beside the music they tell you the truth. <NuxtLink to="/learn/ldw-near-miss">Did I win, or just hear bells?</NuxtLink></p>
    </LearnSection>
    <LearnSection
      title="You never know which spin will pay"
      :figure="exp ? `${formatPercent(exp.hitPct, 0)} and ${formatPercent(exp.trueWinPct, 0)}` : 'Spinning…'"
      label="Canal Royale spins that pay something, and spins that pay more than the bet"
    >
      <p>If a machine paid on every tenth spin, you'd get bored. If it never paid, you'd leave. But a prize that could come <em>any</em> time keeps people, and even pigeons, pressing the button longer than anything else researchers have tried. Stopping always feels one spin too early.</p>
    </LearnSection>
    <LearnSection title="It keeps you close">
      <p>Jackpot, jackpot, one row off. A near miss lights up some of the same parts of the brain as a win. People say it feels worse than a plain loss, and it still makes them want to go again. <NuxtLink to="/learn/telnaes-reels">Why do I keep almost winning?</NuxtLink></p>
    </LearnSection>
    <LearnSection title="It hides the dollars">
      <p>On a penny machine a $10 bill turns into <b>1,000 credits</b>, and a 25¢ bet is just a friendly little “25”. Credits don't feel like money, and 500 sounds like more than $5. Every machine here shows you the dollars too.</p>
    </LearnSection>
    <LearnSection title="It lets you feel in charge">
      <p>Stop buttons, good timing, the way you always tap twice. None of it steers anything. On <NuxtLink to="/learn/pachislo">Stock Rush</NuxtLink> you stop every reel yourself, and still can't win a prize that wasn't drawn before your first press. Open the X-ray after a spin to see the numbers that had already decided it.</p>
    </LearnSection>
    <LearnSection title="It never tells you to go home">
      <p>No clocks, no windows, fast spins, and every win announced to the whole room. The casino's slice of one spin is small. Its slice of a thousand isn't, so what it really sells is the next spin.</p>
      <p>Here, the way out is easy to find. <NuxtLink to="/history">History</NuxtLink> shows what your visit should have cost and what it did. <NuxtLink to="/sim-lab">The count room</NuxtLink> shows how a visit usually ends before you start. And Start over is always two clicks away. Feeling sure it's all a <NuxtLink to="/learn/myths">matter of time</NuxtLink>? It isn't.</p>
      <LearnDisclosure label="The casino's words for this">
        <p>A celebrated loss is a <b>loss disguised as a win</b>. Prizes that come at unpredictable times are <b>variable-ratio reinforcement</b>. Feeling in charge when you aren't is the <b>illusion of control</b>. And what casinos try to increase is <b>time on device</b>: how long you stay in the chair.</p>
        <p>The percentages come from {{ N.toLocaleString('en-US') }} spins your browser just played on the real Canal Royale.</p>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>
