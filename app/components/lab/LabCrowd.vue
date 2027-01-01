<!-- app/components/lab/LabCrowd.vue -->
<!-- How one machine treated the crowd. -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { CROWD_COLORS, crowdOf } from '~/utils/crowd'
import { formatCents } from '~/utils/format'
import { compareSide, money } from '~/utils/labCompare'
import CrowdPicture from './CrowdPicture.vue'

const props = defineProps<{ result: SimLabResult }>()
const side = computed(() => compareSide(props.result))
const crowd = computed(() => crowdOf(props.result))
const people = computed(() => crowd.value.reduce((a, b) => a + b, 0))
const whole = (n: number): string => n.toLocaleString('en-US')
const ends = computed(() => [
  'ran out of money',
  'left with the same or less',
  `left with more than ${formatCents(side.value.startCents)}`
].map((words, i) => ({ words, n: crowd.value[i]!, color: CROWD_COLORS[i]! })))
</script>

<template>
  <section class="crowd">
    <h2 data-test="crowd-title">
      {{ side.name }}: {{ crowd[0] === 0 ? 'nobody' : `${whole(crowd[0])} of ${whole(people)}` }} ran out of money
    </h2>
    <CrowdPicture
      :parts="crowd"
      aria-hidden="true"
    />
    <ul>
      <li
        v-for="e in ends"
        :key="e.words"
        :style="{ color: e.color }"
      >
        <b>{{ whole(e.n) }}</b> {{ e.words }}
      </li>
    </ul>
    <p>
      They brought {{ money(side.startCents) }} each and went home with {{ money(side.meanCents) }} on
      average. On the way, each of them bet {{ money(side.betCents) }}, winnings bet again included.
    </p>
  </section>
</template>

<style scoped>
.crowd { display: grid; gap: 16px; align-content: start; min-width: 0; padding: 22px clamp(14px, 3vw, 30px) 26px; border-radius: 16px; background: #07302d; }
h2 { font: 400 clamp(23px, 3vw, 32px)/1.12 var(--font-sign); text-wrap: balance; }
ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; font-size: 15px; line-height: 1.3; }
b { display: block; font: 400 clamp(25px, 4vw, 40px)/1.1 Bungee, sans-serif; }
p { max-width: 70ch; }
</style>
