<!-- app/components/lab/SurvivalCurve.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import type { SimLabResult } from '~/engine/sessions'
import { formatPercent } from '~/utils/format'
import { chartHelp } from '~/utils/chartHelp'
import { PLAYING_AXIS, plotX, plotY, spinAxis, whole } from '~/utils/chartScale'
import type { ChartPoint } from '~/utils/chartScale'
import ChartFrame from './ChartFrame.vue'

const props = defineProps<{ result: SimLabResult }>()
const COLOR = '#34d399'
const cap = computed(() => props.result.spinCap || 1)

const line = computed(() =>
  props.result.survival.map(s => `${plotX(s.spins / cap.value).toFixed(1)},${plotY(s.fraction).toFixed(1)}`).join(' '))
const points = computed<ChartPoint[]>(() => props.result.survival.map((s) => {
  const left = Math.round(s.fraction * props.result.sessions)
  return {
    x: plotX(s.spins / cap.value),
    heading: `At spin ${whole(s.spins)}`,
    rows: [
      { value: formatPercent(s.fraction, 1), label: 'still playing', color: COLOR },
      { value: whole(left), label: `of ${whole(props.result.sessions)} players` },
      { value: whole(props.result.sessions - left), label: 'out of money by then' }
    ],
    dots: [{ y: plotY(s.fraction), color: COLOR }]
  }
}))
const numbers = computed(() => {
  const s = props.result.survival
  const every = Math.max(1, Math.round((s.length - 1) / 10))
  return {
    head: ['Spin', 'Still playing', 'Players'],
    rows: s.filter((_, i) => i % every === 0 || i === s.length - 1)
      .map(p => [whole(p.spins), formatPercent(p.fraction, 1), whole(p.fraction * props.result.sessions)])
  }
})
const summary = computed(() =>
  `Share of bankrolls still solvent over ${props.result.spinCap} spins, ending at ${formatPercent(props.result.survival.at(-1)?.fraction ?? 0)} survival.`
)
</script>

<template>
  <ChartFrame
    title="Survival curve"
    :summary="summary"
    :help="chartHelp('survival', result)"
    :x="spinAxis(cap)"
    :y="PLAYING_AXIS"
    :points="points"
    :numbers="numbers"
  >
    <polyline
      :points="line"
      fill="none"
      :stroke="COLOR"
      stroke-width="2"
    />
  </ChartFrame>
</template>
